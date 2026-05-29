const db = require('../config/db');
const { normalizeWaNumber } = require('../utils/dateHelper');

async function list(req, res) {
  const [rows] = await db.query(`
    SELECT s.*, p.name as package_name, p.price as package_price,
           p.speed_up_mbps, p.speed_down_mbps,
           (SELECT COUNT(*) FROM billing_invoices i WHERE i.subscription_id = s.id AND i.status IN ('UNPAID','OVERDUE')) as unpaid_count
    FROM billing_subscriptions s
    JOIN billing_packages p ON s.package_id = p.id
    ORDER BY s.created_at DESC
  `);
  res.json(rows);
}

async function getById(req, res) {
  const [rows] = await db.query(`
    SELECT s.*, p.name as package_name, p.price as package_price,
           p.speed_up_mbps, p.speed_down_mbps
    FROM billing_subscriptions s
    JOIN billing_packages p ON s.package_id = p.id
    WHERE s.id = ?
  `, [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Subscription tidak ditemukan' });
  res.json(rows[0]);
}

async function create(req, res) {
  const {
    jnet_client_id, jnet_pppoe_secret_id, jnet_device_id, pppoe_username,
    customer_name, customer_address, wa_number,
    package_id, due_day, start_date, notes
  } = req.body;

  if (!pppoe_username || !customer_name || !wa_number || !package_id || !due_day || !start_date) {
    return res.status(400).json({ error: 'Field wajib tidak lengkap' });
  }

  const normalized = normalizeWaNumber(wa_number);
  const [result] = await db.query(
    `INSERT INTO billing_subscriptions
     (jnet_client_id, jnet_pppoe_secret_id, jnet_device_id, pppoe_username, customer_name, customer_address, wa_number, package_id, due_day, start_date, notes, created_by)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
    [jnet_client_id || null, jnet_pppoe_secret_id || null, jnet_device_id || null,
     pppoe_username, customer_name, customer_address || null, normalized,
     package_id, due_day, start_date, notes || null, req.admin.id]
  );
  const [rows] = await db.query('SELECT * FROM billing_subscriptions WHERE id = ?', [result.insertId]);
  res.status(201).json(rows[0]);
}

async function update(req, res) {
  const { id } = req.params;
  const { customer_name, customer_address, wa_number, package_id, due_day, notes, status } = req.body;
  const normalized = wa_number ? normalizeWaNumber(wa_number) : undefined;

  await db.query(
    `UPDATE billing_subscriptions SET
     customer_name=COALESCE(?,customer_name),
     customer_address=COALESCE(?,customer_address),
     wa_number=COALESCE(?,wa_number),
     package_id=COALESCE(?,package_id),
     due_day=COALESCE(?,due_day),
     notes=COALESCE(?,notes),
     status=COALESCE(?,status)
     WHERE id=?`,
    [customer_name, customer_address, normalized, package_id, due_day, notes, status, id]
  );
  const [rows] = await db.query('SELECT * FROM billing_subscriptions WHERE id = ?', [id]);
  if (!rows.length) return res.status(404).json({ error: 'Subscription tidak ditemukan' });
  res.json(rows[0]);
}

async function remove(req, res) {
  const { id } = req.params;
  await db.query('UPDATE billing_subscriptions SET status = "TERMINATED" WHERE id = ?', [id]);
  res.json({ message: 'Subscription diterminasi' });
}

async function getInvoices(req, res) {
  const [rows] = await db.query(
    'SELECT * FROM billing_invoices WHERE subscription_id = ? ORDER BY created_at DESC',
    [req.params.id]
  );
  res.json(rows);
}

module.exports = { list, getById, create, update, remove, getInvoices };
