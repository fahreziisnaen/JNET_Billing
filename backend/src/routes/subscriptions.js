const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/subscriptionController');
const adminAuth = require('../middleware/adminAuth');

router.get('/', adminAuth, ctrl.list);
router.get('/:id', adminAuth, ctrl.getById);
router.post('/', adminAuth, ctrl.create);
router.put('/:id', adminAuth, ctrl.update);
router.delete('/:id', adminAuth, ctrl.remove);
router.get('/:id/invoices', adminAuth, ctrl.getInvoices);

module.exports = router;
