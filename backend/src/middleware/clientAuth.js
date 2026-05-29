const jwt = require('jsonwebtoken');

async function clientAuth(req, res, next) {
  try {
    const token = req.cookies?.portal_token || req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.type !== 'client') return res.status(401).json({ error: 'Invalid token type' });

    req.client = { subscriptionId: payload.subscriptionId, waNumber: payload.waNumber };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

module.exports = clientAuth;
