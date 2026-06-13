const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const { getDashboardSummary } = require('../controllers/dashboardController');

router.get('/summary', protect, admin, getDashboardSummary);

module.exports = router;