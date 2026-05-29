const db = require('../config/db');
const dayjs = require('dayjs');
const { generateInvoiceNumber } = require('../utils/invoiceNumber');
const { getDueDate } = require('../utils/dateHelper');
const { generateInvoicePDF } = require('../services/pdfService');

async function list(req, res) {
  const { status, month, year } = req.query;
  let sql = `
    SELECT i.*, s.customer_name, s.pppoe_username, s.wa_number,
           p.name as package_name, p.price as package_price
    FROM billing_invoices i
    JOIN billing_subscriptions s ON i.subscription_id = s.id
    JOIN billing_packages p ON s.package_id = p.id
    WHERE 1=1
  `;
  const params = [];
  if (status) { sql += ' AND i.status = ?'; params.push(status); }
  if (year) { sql += ' AND YEAR(i.due_date) = ?'; params.push(year); }
  if (month) { sql += ' AND MONTH(i.due_date) = ?'; params.push(month); }
  sql += ' ORDER BY i.created_at DESC';

  const [rows] = await db.query(sql, params);
  res.json(rows);
}

async function getById(req, res) {
  const [rows] = await db.query(`
    SELECT i.*, s.customer_name, s.pppoe_username, s.wa_number, s.customer_address,
           s.jnet_pppoe_secret_id, s.jnet_device_id,
           p.name as package_name, p.price as package_price,
           p.speed_up_mbps, p.speed_down_mbps
    FROM billing_invoices i
    JOIN billing_subscriptions s ON i.subscription_id = s.id
    JOIN billing_packages p ON s.package_id = p.id
    WHERE i.id = ?
  `, [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Invoice tidak ditemukan' });

  const [payments] = await db.query('SELECT * FROM billing_payments WHERE invoice_id = ? ORDER BY paid_at DESC', [req.params.id]);
  res.json({ ...rows[0], payments });
}

async function generate(req, res) {
  const { subId } = req.params;
  const { period_start, period_end, due_date, notes } = req.body;

  const [subs] = await db.query(`
    SELECT s.*, p.price FROM billing_subscriptions s
    JOIN billing_packages p ON s.package_id = p.id
    WHERE s.id = ? AND s.status != 'TERMINATED'
  `, [subId]);
  if (!subs.length) return res.status(404).json({ error: 'Subscription tidak ditemukan' });

  const sub = subs[0];

  // Compute period if not provided
  const now = dayjs();
  const pStart = period_start || now.startOf('month').format('YYYY-MM-DD');
  const pEnd = period_end || now.endOf('month').format('YYYY-MM-DD');
  const dueDate = due_date || getDueDate(now.year(), now.month() + 1, sub.due_day);

  // Duplicate protection
  const [existing] = await db.query(
    `SELECT id FROM billing_invoices WHERE subscription_id = ? AND status != 'VOID'
     AND period_start = ? AND period_end = ?`,
    [subId, pStart, pEnd]
  );
  if (existing.length) return res.status(409).json({ error: 'Invoice untuk periode ini sudah ada' });

  const invoiceNumber = await generateInvoiceNumber();
  const [result] = await db.query(
    `INSERT INTO billing_invoices (invoice_number, subscription_id, period_start, period_end, amount, due_date, notes, generated_by)
     VALUES (?,?,?,?,?,?,?,?)`,
    [invoiceNumber, subId, pStart, pEnd, sub.price, dueDate, notes || null, req.admin.id]
  );

  const [rows] = await db.query('SELECT * FROM billing_invoices WHERE id = ?', [result.insertId]);
  res.status(201).json(rows[0]);
}

async function downloadPDF(req, res) {
  const [rows] = await db.query(`
    SELECT i.*, s.customer_name, s.pppoe_username, s.wa_number, s.customer_address,
           p.name as package_name, p.speed_up_mbps, p.speed_down_mbps
    FROM billing_invoices i
    JOIN billing_subscriptions s ON i.subscription_id = s.id
    JOIN billing_packages p ON s.package_id = p.id
    WHERE i.id = ?
  `, [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Invoice tidak ditemukan' });

  const invoice = rows[0];
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="invoice-${invoice.invoice_number}.pdf"`);
  generateInvoicePDF(invoice, res);
}

async function voidInvoice(req, res) {
  const { id } = req.params;
  await db.query('UPDATE billing_invoices SET status = "VOID" WHERE id = ?', [id]);
  res.json({ message: 'Invoice di-void' });
}

module.exports = { list, getById, generate, downloadPDF, voidInvoice };
