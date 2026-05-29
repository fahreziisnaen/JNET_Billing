const jwt = require('jsonwebtoken');
const db = require('../config/db');

async function adminAuth(req, res, next) {
  try {
    const token = req.cookies?.billing_token || req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.type !== 'admin') return res.status(401).json({ error: 'Invalid token type' });

    const [rows] = await db.query(
      'SELECT id, name, email, role, is_active FROM admin_users WHERE id = ?',
      [payload.id]
    );
    if (!rows.length || !rows[0].is_active) return res.status(401).json({ error: 'User not found or inactive' });

    req.admin = rows[0];
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

module.exports = adminAuth;
