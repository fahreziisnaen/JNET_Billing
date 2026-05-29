const db = require('../config/db');
const jnetService = require('../services/jnetService');
const waNotifService = require('../services/waNotifService');
const path = require('path');

async function list(req, res) {
  const [rows] = await db.query(`
    SELECT bp.*, bi.invoice_number, bi.amount as invoice_amount,
           s.customer_name, s.pppoe_username, s.wa_number,
           au.name as recorded_by_name
    FROM billing_payments bp
    JOIN billing_invoices bi ON bp.invoice_id = bi.id
    JOIN billing_subscriptions s ON bi.subscription_id = s.id
    LEFT JOIN admin_users au ON bp.recorded_by = au.id
    ORDER BY bp.created_at DESC
  `);
  res.json(rows);
}

async function getById(req, res) {
  const [rows] = await db.query(
    'SELECT * FROM billing_payments WHERE id = ?', [req.params.id]
  );
  if (!rows.length) return res.status(404).json({ error: 'Payment tidak ditemukan' });
  res.json(rows[0]);
}

async function create(req, res) {
  const { invoice_id, paid_at, amount, method, reference_number, notes } = req.body;
  const proof_image_path = req.file ? `/uploads/payment-proofs/${req.file.filename}` : null;

  if (!invoice_id || !paid_at || !amount || !method) {
    return res.status(400).json({ error: 'invoice_id, paid_at, amount, method wajib diisi' });
  }

  // Get invoice details
  const [invRows] = await db.query(`
    SELECT i.*, s.customer_name, s.wa_number, s.jnet_pppoe_secret_id, s.jnet_device_id, s.id as sub_id
    FROM billing_invoices i
    JOIN billing_subscriptions s ON i.subscription_id = s.id
    WHERE i.id = ?
  `, [invoice_id]);
  if (!invRows.length) return res.status(404).json({ error: 'Invoice tidak ditemukan' });

  const inv = invRows[0];
  if (inv.status === 'PAID') return res.status(409).json({ error: 'Invoice sudah lunas' });
  if (inv.status === 'VOID') return res.status(409).json({ error: 'Invoice sudah di-void' });

  // Insert payment
  const [result] = await db.query(
    `INSERT INTO billing_payments (invoice_id, paid_at, amount, method, reference_number, proof_image_path, recorded_by, notes)
     VALUES (?,?,?,?,?,?,?,?)`,
    [invoice_id, paid_at, amount, method, reference_number || null, proof_image_path, req.admin.id, notes || null]
  );

  // Update invoice status
  await db.query('UPDATE billing_invoices SET status = "PAID" WHERE id = ?', [invoice_id]);

  // Unisolate via JNET (non-blocking, graceful on failure)
  let unisolateWarning = null;
  if (inv.jnet_pppoe_secret_id && inv.jnet_device_id) {
    try {
      await jnetService.unisolate(inv.jnet_pppoe_secret_id, inv.jnet_device_id);
      await db.query('UPDATE billing_subscriptions SET status = "ACTIVE" WHERE id = ?', [inv.sub_id]);
    } catch (err) {
      unisolateWarning = 'Gagal unisolate JNET — lakukan manual. Error: ' + err.message;
      console.error('Unisolate failed:', err.message);
    }
  } else {
    await db.query('UPDATE billing_subscriptions SET status = "ACTIVE" WHERE id = ?', [inv.sub_id]);
  }

  // Send WA confirmation
  try {
    const paymentData = { ...inv, paid_at, amount: req.body.amount };
    await waNotifService.sendPaymentConfirm(paymentData);
    await db.query(
      `INSERT INTO wa_notification_logs (invoice_id, subscription_id, notification_type, status, message_preview)
       VALUES (?,?,'PAYMENT_CONFIRM','SENT',?)`,
      [invoice_id, inv.sub_id, `Pembayaran ${inv.invoice_number} dikonfirmasi`]
    );
  } catch (err) {
    console.error('WA confirm failed:', err.message);
  }

  const response = { message: 'Pembayaran berhasil dicatat', payment_id: result.insertId };
  if (unisolateWarning) response.warning = unisolateWarning;
  res.status(201).json(response);
}

module.exports = { list, getById, create };
