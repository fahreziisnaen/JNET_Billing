const axios = require('axios');

let jnetToken = process.env.JNET_API_TOKEN || '';

const jnetClient = axios.create({
  baseURL: process.env.JNET_API_BASE_URL || 'http://localhost:9494',
  timeout: 10000,
});

jnetClient.interceptors.request.use((config) => {
  if (jnetToken) {
    config.headers['Authorization'] = `Bearer ${jnetToken}`;
  }
  return config;
});

function setJnetToken(token) {
  jnetToken = token;
}

function getJnetToken() {
  return jnetToken;
}

module.exports = { jnetClient, setJnetToken, getJnetToken };
