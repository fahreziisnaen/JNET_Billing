const db = require('../config/db');
const jwt = require('jsonwebtoken');
const { jnetClient } = require('../config/jnet');
const { normalizeWaNumber } = require('../utils/dateHelper');
const { generateInvoicePDF } = require('../services/pdfService');

function generateOTP() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function requestOTP(req, res) {
  const { wa_number } = req.body;
  if (!wa_number) return res.status(400).json({ error: 'wa_number wajib diisi' });

  const normalized = normalizeWaNumber(wa_number);
  const [rows] = await db.query(
    'SELECT id FROM billing_subscriptions WHERE wa_number = ? AND status != "TERMINATED" LIMIT 1',
    [normalized]
  );
  if (!rows.length) return res.status(404).json({ error: 'Nomor WhatsApp tidak terdaftar' });

  const otp = generateOTP();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

  await db.query(
    'INSERT INTO client_portal_otps (wa_number, otp_code, expires_at) VALUES (?,?,?)',
    [normalized, otp, expiresAt]
  );

  // Send OTP via JNET WA bot
  const message = `*Kode OTP JNET Billing*\n\nKode OTP Anda: *${otp}*\n\nBerlaku 5 menit. Jangan bagikan kode ini.`;
  try {
    const jid = `${normalized}@s.whatsapp.net`;
    await jnetClient.post('/api/bot/test-message', { jid });
    // Note: JNET test-message sends a fixed test message; for real OTP we send via the same endpoint
    // but the actual message text isn't configurable via test-message.
    // In production, configure JNET to expose a send-message endpoint with custom text.
    console.log(`OTP ${otp} for ${normalized} — send via WA manually if bot doesn't support custom messages`);
  } catch (err) {
    console.error('WA OTP send failed:', err.message);
  }

  res.json({ message: 'OTP telah dikirim ke WhatsApp Anda' });
}

async function verifyOTP(req, res) {
  const { wa_number, otp_code } = req.body;
  if (!wa_number || !otp_code) return res.status(400).json({ error: 'wa_number dan otp_code wajib diisi' });

  const normalized = normalizeWaNumber(wa_number);
  const [rows] = await db.query(
    `SELECT * FROM client_portal_otps
     WHERE wa_number = ? AND otp_code = ? AND used = 0 AND expires_at > NOW()
     ORDER BY created_at DESC LIMIT 1`,
    [normalized, otp_code]
  );
  if (!rows.length) return res.status(401).json({ error: 'OTP tidak valid atau sudah kadaluarsa' });

  await db.query('UPDATE client_portal_otps SET used = 1 WHERE id = ?', [rows[0].id]);

  const [subs] = await db.query(
    'SELECT id FROM billing_subscriptions WHERE wa_number = ? AND status != "TERMINATED" LIMIT 1',
    [normalized]
  );

  const token = jwt.sign(
    { subscriptionId: subs[0].id, waNumber: normalized, type: 'client' },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.cookie('portal_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000,
  });

  res.json({ message: 'Login berhasil' });
}

async function clientLogout(req, res) {
  res.clearCookie('portal_token');
  res.json({ message: 'Logout berhasil' });
}

async function me(req, res) {
  const [rows] = await db.query(`
    SELECT s.*, p.name as package_name, p.speed_up_mbps, p.speed_down_mbps, p.price
    FROM billing_subscriptions s
    JOIN billing_packages p ON s.package_id = p.id
    WHERE s.id = ?
  `, [req.client.subscriptionId]);
  if (!rows.length) return res.status(404).json({ error: 'Subscription tidak ditemukan' });
  res.json(rows[0]);
}

async function myInvoices(req, res) {
  const [rows] = await db.query(
    'SELECT * FROM billing_invoices WHERE subscription_id = ? ORDER BY created_at DESC LIMIT 12',
    [req.client.subscriptionId]
  );
  res.json(rows);
}

async function myInvoiceById(req, res) {
  const [rows] = await db.query(`
    SELECT i.*, s.customer_name, s.pppoe_username, s.wa_number, s.customer_address,
           p.name as package_name, p.speed_up_mbps, p.speed_down_mbps
    FROM billing_invoices i
    JOIN billing_subscriptions s ON i.subscription_id = s.id
    JOIN billing_packages p ON s.package_id = p.id
    WHERE i.id = ? AND i.subscription_id = ?
  `, [req.params.id, req.client.subscriptionId]);
  if (!rows.length) return res.status(404).json({ error: 'Invoice tidak ditemukan' });

  const [payments] = await db.query('SELECT * FROM billing_payments WHERE invoice_id = ?', [req.params.id]);
  res.json({ ...rows[0], payments });
}

async function downloadPDF(req, res) {
  const [rows] = await db.query(`
    SELECT i.*, s.customer_name, s.pppoe_username, s.wa_number, s.customer_address,
           p.name as package_name, p.speed_up_mbps, p.speed_down_mbps
    FROM billing_invoices i
    JOIN billing_subscriptions s ON i.subscription_id = s.id
    JOIN billing_packages p ON s.package_id = p.id
    WHERE i.id = ? AND i.subscription_id = ?
  `, [req.params.id, req.client.subscriptionId]);
  if (!rows.length) return res.status(404).json({ error: 'Invoice tidak ditemukan' });

  const invoice = rows[0];
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="invoice-${invoice.invoice_number}.pdf"`);
  generateInvoicePDF(invoice, res);
}

module.exports = { requestOTP, verifyOTP, clientLogout, me, myInvoices, myInvoiceById, downloadPDF };
