const express = require('express');
const router = express.Router();
const feedingController = require('../controllers/feedingController');

router.get('/', feedingController.getAllFeeding);
router.get('/pond/:id', feedingController.getFeedingByPondId);
router.post('/', feedingController.createFeeding);
router.delete('/:id', feedingController.deleteFeeding);

module.exports = router;
