const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/jnetSyncController');
const adminAuth = require('../middleware/adminAuth');

router.get('/pppoe-secrets', adminAuth, ctrl.getPPPoESecrets);
router.get('/pppoe-profiles', adminAuth, ctrl.getPPPoEProfiles);
router.get('/clients', adminAuth, ctrl.getClients);
router.get('/bot-status', adminAuth, ctrl.getBotStatus);
router.post('/update-token', adminAuth, ctrl.updateToken);

module.exports = router;
