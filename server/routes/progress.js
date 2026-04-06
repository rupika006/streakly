const express = require('express');
const router = express.Router();
const { getProgress, getCalendarData } = require('../controllers/progressController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getProgress);
router.get('/calendar', getCalendarData);

module.exports = router;
