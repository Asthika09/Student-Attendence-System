const Student = require('../models/Student');
const Attendance = require('../models/Attendance');

// @desc    Get administrative metrics
// @route   GET /api/dashboard/summary
// @access  Private/Admin
const getDashboardSummary = async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const todayAttendance = await Attendance.find({ date: today });

    const presentToday = todayAttendance.filter((a) => a.status === 'Present').length;
    const absentToday = todayAttendance.filter((a) => a.status === 'Absent').length;
    const lateToday = todayAttendance.filter((a) => a.status === 'Late').length;

    const totalAttendanceAllTime = await Attendance.countDocuments();
    const totalPresentAllTime = await Attendance.countDocuments({ status: { $in: ['Present', 'Late'] } });

    const overallPercentage =
      totalAttendanceAllTime > 0
        ? ((totalPresentAllTime / totalAttendanceAllTime) * 100).toFixed(2)
        : '0.00';

    // Retrieve recent history records
    const recentRecords = await Attendance.find()
      .sort({ date: -1, updatedAt: -1 })
      .limit(10);

    // Populate student information inside summary listings
    const formattedRecent = [];
    for (let record of recentRecords) {
      const student = await Student.findOne({ studentId: record.studentId });
      formattedRecent.push({
        _id: record._id,
        studentId: record.studentId,
        name: student ? student.name : 'Unknown Student',
        status: record.status,
        date: record.date,
      });
    }

    res.json({
      stats: {
        totalStudents,
        presentToday,
        absentToday,
        lateToday,
        overallPercentage: Number(overallPercentage),
      },
      recentAttendance: formattedRecent,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardSummary,
};