const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/invoiceController');
const adminAuth = require('../middleware/adminAuth');

router.get('/', adminAuth, ctrl.list);
router.get('/:id', adminAuth, ctrl.getById);
router.post('/generate/:subId', adminAuth, ctrl.generate);
router.get('/:id/pdf', adminAuth, ctrl.downloadPDF);
router.put('/:id/void', adminAuth, ctrl.voidInvoice);

module.exports = router;
