const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const {
  markAttendance,
  getAttendance,
  getStudentAttendance,
} = require('../controllers/attendanceController');

router.post('/mark', protect, admin, markAttendance);
router.get('/', protect, admin, getAttendance);
router.get('/student/:id', protect, getStudentAttendance);

module.exports = router;