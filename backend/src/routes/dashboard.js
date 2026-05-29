const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/dashboardController');
const adminAuth = require('../middleware/adminAuth');

router.get('/summary', adminAuth, ctrl.summary);
router.get('/revenue', adminAuth, ctrl.revenue);
router.get('/due-today', adminAuth, ctrl.dueToday);
router.get('/overdue', adminAuth, ctrl.overdue);

module.exports = router;
