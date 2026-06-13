const Student = require('../models/Student');
const User = require('../models/User');

// @desc    Get all students with search and filter
// @route   GET /api/students
// @access  Private/Admin
const getStudents = async (req, res) => {
  try {
    const { search, department, semester } = req.query;
    let query = {};

    if (department) query.department = department;
    if (semester) query.semester = semester;

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const students = await Student.find(query).sort({ studentId: 1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a student (And corresponding student user account)
// @route   POST /api/students
// @access  Private/Admin
const createStudent = async (req, res) => {
  const { studentId, name, email, department, semester } = req.body;

  try {
    const studentExists = await Student.findOne({ $or: [{ studentId }, { email }] });

    if (studentExists) {
      return res.status(400).json({ message: 'Student ID or email already exists' });
    }

    // Create academic profile
    const student = await Student.create({
      studentId,
      name,
      email,
      department,
      semester,
    });

    // Create user login account (default password as Student ID)
    const userExists = await User.findOne({ email });
    if (!userExists) {
      await User.create({
        name,
        email,
        password: studentId, // Default password set to studentId
        role: 'student',
      });
    }

    res.status(201).json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update student details
// @route   PUT /api/students/:id
// @access  Private/Admin
const updateStudent = async (req, res) => {
  const { name, email, department, semester, studentId } = req.body;

  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const originalEmail = student.email;

    student.name = name || student.name;
    student.email = email || student.email;
    student.department = department || student.department;
    student.semester = semester || student.semester;
    student.studentId = studentId || student.studentId;

    const updatedStudent = await student.save();

    // Synchronize updates into the corresponding User login record
    const user = await User.findOne({ email: originalEmail });
    if (user) {
      user.name = student.name;
      user.email = student.email;
      await user.save();
    }

    res.json(updatedStudent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a student
// @route   DELETE /api/students/:id
// @access  Private/Admin
const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    // Remove user login account linked by email
    await User.findOneAndDelete({ email: student.email });

    // Remove student profile
    await Student.findByIdAndDelete(req.params.id);

    res.json({ message: 'Student profile and corresponding system user removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
};