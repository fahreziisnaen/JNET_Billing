const { jnetClient, setJnetToken } = require('../config/jnet');

async function getPPPoESecrets(req, res) {
  const { deviceId } = req.query;
  if (!deviceId) return res.status(400).json({ error: 'deviceId wajib diisi' });
  try {
    const response = await jnetClient.get('/api/pppoe/secrets', { params: { deviceId } });
    res.json(response.data);
  } catch (err) {
    const status = err.response?.status || 500;
    if (status === 401) return res.status(502).json({ error: 'JNET token expired — perbarui JNET_API_TOKEN', code: 'JNET_TOKEN_EXPIRED' });
    res.status(502).json({ error: 'Gagal mengambil data dari JNET: ' + err.message });
  }
}

async function getPPPoEProfiles(req, res) {
  const { deviceId } = req.query;
  if (!deviceId) return res.status(400).json({ error: 'deviceId wajib diisi' });
  try {
    const response = await jnetClient.get('/api/pppoe/profiles', { params: { deviceId } });
    res.json(response.data);
  } catch (err) {
    const status = err.response?.status || 500;
    if (status === 401) return res.status(502).json({ error: 'JNET token expired', code: 'JNET_TOKEN_EXPIRED' });
    res.status(502).json({ error: 'Gagal mengambil data dari JNET: ' + err.message });
  }
}

async function getClients(req, res) {
  try {
    const response = await jnetClient.get('/api/clients');
    res.json(response.data);
  } catch (err) {
    const status = err.response?.status || 500;
    if (status === 401) return res.status(502).json({ error: 'JNET token expired', code: 'JNET_TOKEN_EXPIRED' });
    res.status(502).json({ error: 'Gagal mengambil data dari JNET: ' + err.message });
  }
}

async function getBotStatus(req, res) {
  try {
    const response = await jnetClient.get('/api/bot/qr');
    res.json({ connected: response.data.connected });
  } catch (err) {
    res.status(502).json({ error: 'Gagal mengambil status bot JNET', connected: false });
  }
}

async function updateToken(req, res) {
  const { token } = req.body;
  if (!token) return res.status(400).json({ error: 'token wajib diisi' });
  setJnetToken(token);
  res.json({ message: 'JNET token berhasil diperbarui (berlaku sampai restart)' });
}

module.exports = { getPPPoESecrets, getPPPoEProfiles, getClients, getBotStatus, updateToken };
