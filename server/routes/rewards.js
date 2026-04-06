const express = require('express');
const router = express.Router();
const { getRewards, solveRiddle } = require('../controllers/rewardController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getRewards);
router.post('/:id/solve', solveRiddle);

module.exports = router;
