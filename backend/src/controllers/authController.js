const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email dan password wajib diisi' });

  const [rows] = await db.query('SELECT * FROM admin_users WHERE email = ? AND is_active = 1', [email]);
  if (!rows.length) return res.status(401).json({ error: 'Email atau password salah' });

  const user = rows[0];
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return res.status(401).json({ error: 'Email atau password salah' });

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role, type: 'admin' },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.cookie('billing_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.json({ message: 'Login berhasil', user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}

async function logout(req, res) {
  res.clearCookie('billing_token');
  res.json({ message: 'Logout berhasil' });
}

async function me(req, res) {
  res.json({ user: req.admin });
}

module.exports = { login, logout, me };
