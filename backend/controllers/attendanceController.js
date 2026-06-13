const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

// Helper to normalize dates to the start of the day in UTC
const normalizeDate = (dateStr) => {
  const date = new Date(dateStr);
  date.setUTCHours(0, 0, 0, 0);
  return date;
};

// @desc    Mark or update attendance for students in bulk
// @route   POST /api/attendance/mark
// @access  Private/Admin
const markAttendance = async (req, res) => {
  const { date, attendanceData } = req.body; // Array: [{ studentId, status }]

  if (!date || !attendanceData || !Array.isArray(attendanceData)) {
    return res.status(400).json({ message: 'Invalid attendance parameters provided' });
  }

  try {
    const targetDate = normalizeDate(date);
    const operations = attendanceData.map((record) => {
      return {
        updateOne: {
          filter: { studentId: record.studentId, date: targetDate },
          update: {
            $set: {
              status: record.status,
              markedBy: req.user._id,
            },
          },
          upsert: true,
        },
      };
    });

    await Attendance.bulkWrite(operations);
    res.json({ message: 'Attendance records updated' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get attendance records for filters (date, department, semester)
// @route   GET /api/attendance
// @access  Private/Admin
const getAttendance = async (req, res) => {
  const { date, department, semester } = req.query;

  try {
    let studentFilter = {};
    if (department) studentFilter.department = department;
    if (semester) studentFilter.semester = semester;

    const matchedStudents = await Student.find(studentFilter);
    const studentIds = matchedStudents.map((s) => s.studentId);

    let attendanceFilter = { studentId: { $in: studentIds } };
    if (date) {
      attendanceFilter.date = normalizeDate(date);
    }

    const attendanceRecords = await Attendance.find(attendanceFilter);

    // Merge student info with corresponding attendance data
    const records = matchedStudents.map((student) => {
      const record = attendanceRecords.find((r) => r.studentId === student.studentId);
      return {
        studentId: student.studentId,
        name: student.name,
        department: student.department,
        semester: student.semester,
        status: record ? record.status : 'Unmarked',
        date: record ? record.date : date ? normalizeDate(date) : null,
      };
    });

    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get attendance percentage and log by student reference (academic student ID)
// @route   GET /api/attendance/student/:id
// @access  Private
const getStudentAttendance = async (req, res) => {
  const { id } = req.params; // Can be custom academic studentId or Student DB identifier

  try {
    let student = await Student.findOne({ studentId: id });
    if (!student) {
      // Attempt search by Object ID as secondary option
      student = await Student.findById(id);
    }

    if (!student) {
      return res.status(404).json({ message: 'Referenced student profile not found' });
    }

    // Retrieve entire attendance records for the student
    const history = await Attendance.find({ studentId: student.studentId }).sort({ date: -1 });

    const totalDays = history.length;
    const presentDays = history.filter((h) => h.status === 'Present').length;
    const lateDays = history.filter((h) => h.status === 'Late').length;
    const absentDays = history.filter((h) => h.status === 'Absent').length;

    // Standard metric: 1 Late = 0.5 Present weight, or count late as present for tracking
    const calculatedPercentage =
      totalDays > 0 ? (((presentDays + lateDays * 0.5) / totalDays) * 100).toFixed(2) : '100.00';

    res.json({
      student,
      stats: {
        totalDays,
        presentDays,
        lateDays,
        absentDays,
        percentage: Number(calculatedPercentage),
      },
      history,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  markAttendance,
  getAttendance,
  getStudentAttendance,
};