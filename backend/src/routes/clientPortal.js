const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/clientPortalController');
const clientAuth = require('../middleware/clientAuth');

router.post('/request-otp', ctrl.requestOTP);
router.post('/verify-otp', ctrl.verifyOTP);
router.post('/logout', clientAuth, ctrl.clientLogout);
router.get('/me', clientAuth, ctrl.me);
router.get('/invoices', clientAuth, ctrl.myInvoices);
router.get('/invoices/:id', clientAuth, ctrl.myInvoiceById);
router.get('/invoices/:id/pdf', clientAuth, ctrl.downloadPDF);

module.exports = router;
