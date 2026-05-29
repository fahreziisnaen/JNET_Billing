const db = require('../config/db');

async function list(req, res) {
  const [rows] = await db.query('SELECT * FROM billing_packages ORDER BY price ASC');
  res.json(rows);
}

async function create(req, res) {
  const { name, speed_up_mbps, speed_down_mbps, price, description, pppoe_profile_name } = req.body;
  if (!name || !speed_up_mbps || !speed_down_mbps || !price) {
    return res.status(400).json({ error: 'name, speed_up_mbps, speed_down_mbps, price wajib diisi' });
  }
  const [result] = await db.query(
    'INSERT INTO billing_packages (name, speed_up_mbps, speed_down_mbps, price, description, pppoe_profile_name) VALUES (?,?,?,?,?,?)',
    [name, speed_up_mbps, speed_down_mbps, price, description || null, pppoe_profile_name || null]
  );
  const [rows] = await db.query('SELECT * FROM billing_packages WHERE id = ?', [result.insertId]);
  res.status(201).json(rows[0]);
}

async function update(req, res) {
  const { id } = req.params;
  const { name, speed_up_mbps, speed_down_mbps, price, description, pppoe_profile_name, is_active } = req.body;
  await db.query(
    'UPDATE billing_packages SET name=COALESCE(?,name), speed_up_mbps=COALESCE(?,speed_up_mbps), speed_down_mbps=COALESCE(?,speed_down_mbps), price=COALESCE(?,price), description=COALESCE(?,description), pppoe_profile_name=COALESCE(?,pppoe_profile_name), is_active=COALESCE(?,is_active) WHERE id=?',
    [name, speed_up_mbps, speed_down_mbps, price, description, pppoe_profile_name, is_active, id]
  );
  const [rows] = await db.query('SELECT * FROM billing_packages WHERE id = ?', [id]);
  if (!rows.length) return res.status(404).json({ error: 'Paket tidak ditemukan' });
  res.json(rows[0]);
}

async function remove(req, res) {
  const { id } = req.params;
  await db.query('UPDATE billing_packages SET is_active = 0 WHERE id = ?', [id]);
  res.json({ message: 'Paket dinonaktifkan' });
}

module.exports = { list, create, update, remove };
