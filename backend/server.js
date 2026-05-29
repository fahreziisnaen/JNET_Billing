require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');

const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : ['http://localhost:3001'],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Routes
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/packages', require('./src/routes/packages'));
app.use('/api/subscriptions', require('./src/routes/subscriptions'));
app.use('/api/invoices', require('./src/routes/invoices'));
app.use('/api/payments', require('./src/routes/payments'));
app.use('/api/client', require('./src/routes/clientPortal'));
app.use('/api/dashboard', require('./src/routes/dashboard'));
app.use('/api/jnet', require('./src/routes/jnetSync'));

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// Start cron jobs
require('./src/services/cronService');

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`JNET Billing backend running on port ${PORT}`);
});
