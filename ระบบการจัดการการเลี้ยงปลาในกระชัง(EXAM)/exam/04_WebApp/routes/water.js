const express = require('express');
const router = express.Router();
const waterQualityController = require('../controllers/waterQualityController');

router.get('/', waterQualityController.getAllLogs);
router.get('/pond/:id', waterQualityController.getLogsByPondId);
router.post('/', waterQualityController.createLog);
router.delete('/:id', waterQualityController.deleteLog);

module.exports = router;
