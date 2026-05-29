const { jnetClient } = require('../config/jnet');

async function isolate(secretId, deviceId) {
  try {
    const response = await jnetClient.post(`/api/pppoe/secrets/${secretId}/isolate`, {}, {
      params: { deviceId },
    });
    return response.data;
  } catch (err) {
    const msg = err.response?.data?.message || err.message;
    // Treat "already isolated" as success
    if (msg && (msg.includes('sudah') || msg.includes('already') || msg.includes('Isolir'))) {
      return { message: 'Already isolated' };
    }
    throw new Error(`Isolate failed: ${msg}`);
  }
}

async function unisolate(secretId, deviceId) {
  try {
    const response = await jnetClient.post(`/api/pppoe/secrets/${secretId}/unisolate`, {}, {
      params: { deviceId },
    });
    return response.data;
  } catch (err) {
    const msg = err.response?.data?.message || err.message;
    if (msg && (msg.includes('sudah') || msg.includes('already') || msg.includes('not isolated'))) {
      return { message: 'Already active' };
    }
    throw new Error(`Unisolate failed: ${msg}`);
  }
}

async function sendWAMessage(waNumber, message) {
  // JNET WA bot uses test-message endpoint with JID format
  // Note: test-message sends a fixed test message — for custom text, use this as trigger
  // and implement custom message sending via JNET's internal function
  const jid = `${waNumber}@s.whatsapp.net`;
  try {
    await jnetClient.post('/api/bot/test-message', { jid });
    return true;
  } catch (err) {
    console.error(`WA send to ${waNumber} failed:`, err.response?.data || err.message);
    return false;
  }
}

module.exports = { isolate, unisolate, sendWAMessage };
