const express = require('express');
const router = express.Router();
const { list, create, update, remove } = require('../controllers/packageController');
const adminAuth = require('../middleware/adminAuth');

router.get('/', adminAuth, list);
router.post('/', adminAuth, create);
router.put('/:id', adminAuth, update);
router.delete('/:id', adminAuth, remove);

module.exports = router;
