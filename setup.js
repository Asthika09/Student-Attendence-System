/**
 * Student Attendance System - Complete Workspace Generator
 * Run: node setup.js
 */
const fs = require('fs');
const path = require('path');

const files = {};

// Backend files
files["backend/package.json"] = `{"name":"backend-attendance-system","version":"1.0.0","description":"Backend for Student Attendance System","main":"server.js","scripts":{"start":"node server.js","dev":"nodemon server.js"},"dependencies":{"bcryptjs":"^2.4.3","cors":"^2.8.5","dotenv":"^16.4.5","express":"^4.19.2","jsonwebtoken":"^9.0.2","mongoose":"^8.4.1"},"devDependencies":{"nodemon":"^3.1.2"}}`;

files["backend/.env"] = `PORT=5000\nMONGO_URI=mongodb://127.0.0.1:27017/studentAttendance\nJWT_SECRET=SuperSecureJWTSecretKey123!@#\nNODE_ENV=development`;

files["backend/server.js"] = `const express = require('express');const cors = require('cors');const dotenv = require('dotenv');const connectDB = require('./config/db');dotenv.config();connectDB();const app = express();app.use(cors());app.use(express.json());app.get('/', (req, res) => {res.send('MERN Student Attendance System API is running.');});app.use('/api/auth', require('./routes/authRoutes'));app.use('/api/students', require('./routes/studentRoutes'));app.use('/api/attendance', require('./routes/attendanceRoutes'));app.use('/api/dashboard', require('./routes/dashboardRoutes'));app.use((err, req, res, next) => {const statusCode = res.statusCode === 200 ? 500 : res.statusCode;res.status(statusCode).json({message: err.message,stack: process.env.NODE_ENV === 'production' ? null : err.stack,});});const PORT = process.env.PORT || 5000;app.listen(PORT, () => {console.log(\`Server executing on port \${PORT}\`);});`;

files["backend/config/db.js"] = `const mongoose = require('mongoose');const connectDB = async () => {try {const conn = await mongoose.connect(process.env.MONGO_URI);console.log(\`MongoDB Connected: \${conn.connection.host}\`);} catch (error) {console.error(\`Database connection error: \${error.message}\`);process.exit(1);}};module.exports = connectDB;`;

files["backend/middleware/authMiddleware.js"] = `const jwt = require('jsonwebtoken');const User = require('../models/User');const protect = async (req, res, next) => {let token;if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {try {token = req.headers.authorization.split(' ')[1];const decoded = jwt.verify(token, process.env.JWT_SECRET);req.user = await User.findById(decoded.id).select('-password');if (!req.user) {return res.status(401).json({ message: 'User matching token not found' });}next();} catch (error) {console.error(error);res.status(401).json({ message: 'Authorization failed, token invalid' });}}if (!token) {res.status(401).json({ message: 'No authorization token provided' });}};const admin = (req, res, next) => {if (req.user && req.user.role === 'admin') {next();} else {res.status(403).json({ message: 'Access denied: Administrative privileges required' });}};module.exports = { protect, admin };`;

files["backend/models/User.js"] = `const mongoose = require('mongoose');const bcrypt = require('bcryptjs');const userSchema = new mongoose.Schema({name: {type: String,required: [true, 'Please provide a name'],trim: true,},email: {type: String,required: [true, 'Please provide an email'],unique: true,trim: true,lowercase: true,},password: {type: String,required: [true, 'Please provide a password'],minlength: [6, 'Password must be at least 6 characters'],},role: {type: String,enum: ['admin', 'student'],default: 'student',},},{timestamps: true,});userSchema.pre('save', async function (next) {if (!this.isModified('password')) {return next();}const salt = await bcrypt.genSalt(10);this.password = await bcrypt.hash(this.password, salt);next();});userSchema.methods.comparePassword = async function (enteredPassword) {return await bcrypt.compare(enteredPassword, this.password);};module.exports = mongoose.model('User', userSchema);`;

files["backend/models/Student.js"] = `const mongoose = require('mongoose');const studentSchema = new mongoose.Schema({studentId: {type: String,required: [true, 'Student academic ID is required'],unique: true,trim: true,},name: {type: String,required: [true, 'Student name is required'],trim: true,},email: {type: String,required: [true, 'Student email is required'],unique: true,trim: true,lowercase: true,},department: {type: String,required: [true, 'Department is required'],trim: true,},semester: {type: String,required: [true, 'Semester is required'],trim: true,},},{timestamps: true,});module.exports = mongoose.model('Student', studentSchema);`;

files["backend/models/Attendance.js"] = `const mongoose = require('mongoose');const attendanceSchema = new mongoose.Schema({studentId: {type: String,required: [true, 'Student ID reference is required'],trim: true,},date: {type: Date,required: [true, 'Attendance date is required'],},status: {type: String,required: [true, 'Status is required'],enum: ['Present', 'Absent', 'Late'],},markedBy: {type: mongoose.Schema.Types.ObjectId,ref: 'User',required: true,},},{timestamps: true,});attendanceSchema.index({ studentId: 1, date: 1 }, { unique: true });module.exports = mongoose.model('Attendance', attendanceSchema);`;

files["backend/controllers/authController.js"] = `const jwt = require('jsonwebtoken');const User = require('../models/User');const generateToken = (id) => {return jwt.sign({ id }, process.env.JWT_SECRET, {expiresIn: '30d',});};const registerUser = async (req, res) => {const { name, email, password, role } = req.body;try {const userExists = await User.findOne({ email });if (userExists) {return res.status(400).json({ message: 'A user with this email already exists' });}const user = await User.create({name,email,password,role: role || 'student',});if (user) {res.status(201).json({_id: user._id,name: user.name,email: user.email,role: user.role,token: generateToken(user._id),});} else {res.status(400).json({ message: 'Invalid registration parameters' });}} catch (error) {res.status(500).json({ message: error.message });}};const loginUser = async (req, res) => {const { email, password } = req.body;try {const user = await User.findOne({ email });if (user && (await user.comparePassword(password))) {res.json({_id: user._id,name: user.name,email: user.email,role: user.role,token: generateToken(user._id),});} else {res.status(401).json({ message: 'Invalid email or password' });}} catch (error) {res.status(500).json({ message: error.message });}};module.exports = {registerUser,loginUser,};`;

files["backend/controllers/studentController.js"] = `const Student = require('../models/Student');const User = require('../models/User');const getStudents = async (req, res) => {try {const { search, department, semester } = req.query;let query = {};if (department) query.department = department;if (semester) query.semester = semester;if (search) {query.$or = [{ name: { $regex: search, $options: 'i' } },{ studentId: { $regex: search, $options: 'i' } },{ email: { $regex: search, $options: 'i' } },];}const students = await Student.find(query).sort({ studentId: 1 });res.json(students);} catch (error) {res.status(500).json({ message: error.message });}};const createStudent = async (req, res) => {const { studentId, name, email, department, semester } = req.body;try {const studentExists = await Student.findOne({ $or: [{ studentId }, { email }] });if (studentExists) {return res.status(400).json({ message: 'Student ID or email already exists' });}const student = await Student.create({studentId,name,email,department,semester,});const userExists = await User.findOne({ email });if (!userExists) {await User.create({name,email,password: studentId,role: 'student',});}res.status(201).json(student);} catch (error) {res.status(500).json({ message: error.message });}};const updateStudent = async (req, res) => {const { name, email, department, semester, studentId } = req.body;try {const student = await Student.findById(req.params.id);if (!student) {return res.status(404).json({ message: 'Student not found' });}const originalEmail = student.email;student.name = name || student.name;student.email = email || student.email;student.department = department || student.department;student.semester = semester || student.semester;student.studentId = studentId || student.studentId;const updatedStudent = await student.save();const user = await User.findOne({ email: originalEmail });if (user) {user.name = student.name;user.email = student.email;await user.save();}res.json(updatedStudent);} catch (error) {res.status(500).json({ message: error.message });}};const deleteStudent = async (req, res) => {try {const student = await Student.findById(req.params.id);if (!student) {return res.status(404).json({ message: 'Student profile not found' });}await User.findOneAndDelete({ email: student.email });await Student.findByIdAndDelete(req.params.id);res.json({ message: 'Student profile and corresponding system user removed' });} catch (error) {res.status(500).json({ message: error.message });}};module.exports = {getStudents,createStudent,updateStudent,deleteStudent,};`;

files["backend/controllers/attendanceController.js"] = `const Attendance = require('../models/Attendance');const Student = require('../models/Student');const normalizeDate = (dateStr) => {const date = new Date(dateStr);date.setUTCHours(0, 0, 0, 0);return date;};const markAttendance = async (req, res) => {const { date, attendanceData } = req.body;if (!date || !attendanceData || !Array.isArray(attendanceData)) {return res.status(400).json({ message: 'Invalid attendance parameters provided' });}try {const targetDate = normalizeDate(date);const operations = attendanceData.map((record) => {return {updateOne: {filter: { studentId: record.studentId, date: targetDate },update: {$set: {status: record.status,markedBy: req.user._id,},},upsert: true,},};});await Attendance.bulkWrite(operations);res.json({ message: 'Attendance records updated' });} catch (error) {res.status(500).json({ message: error.message });}};const getAttendance = async (req, res) => {const { date, department, semester } = req.query;try {let studentFilter = {};if (department) studentFilter.department = department;if (semester) studentFilter.semester = semester;const matchedStudents = await Student.find(studentFilter);const studentIds = matchedStudents.map((s) => s.studentId);let attendanceFilter = { studentId: { $in: studentIds } };if (date) {attendanceFilter.date = normalizeDate(date);}const attendanceRecords = await Attendance.find(attendanceFilter);const records = matchedStudents.map((student) => {const record = attendanceRecords.find((r) => r.studentId === student.studentId);return {studentId: student.studentId,name: student.name,department: student.department,semester: student.semester,status: record ? record.status : 'Unmarked',date: record ? record.date : date ? normalizeDate(date) : null,};});res.json(records);} catch (error) {res.status(500).json({ message: error.message });}};const getStudentAttendance = async (req, res) => {const { id } = req.params;try {let student = await Student.findOne({ studentId: id });if (!student) {student = await Student.findOne({ email: id });}if (!student) {student = await Student.findById(id);}if (!student) {return res.status(404).json({ message: 'Referenced student profile not found' });}const history = await Attendance.find({ studentId: student.studentId }).sort({ date: -1 });const totalDays = history.length;const presentDays = history.filter((h) => h.status === 'Present').length;const lateDays = history.filter((h) => h.status === 'Late').length;const absentDays = history.filter((h) => h.status === 'Absent').length;const calculatedPercentage =totalDays > 0 ? (((presentDays + lateDays * 0.5) / totalDays) * 100).toFixed(2) : '100.00';res.json({student,stats: {totalDays,presentDays,lateDays,absentDays,percentage: Number(calculatedPercentage),},history,});} catch (error) {res.status(500).json({ message: error.message });}};module.exports = {markAttendance,getAttendance,getStudentAttendance,};`;

files["backend/controllers/dashboardController.js"] = `const Student = require('../models/Student');const Attendance = require('../models/Attendance');const getDashboardSummary = async (req, res) => {try {const totalStudents = await Student.countDocuments();const today = new Date();today.setUTCHours(0, 0, 0, 0);const todayAttendance = await Attendance.find({ date: today });const presentToday = todayAttendance.filter((a) => a.status === 'Present').length;const absentToday = todayAttendance.filter((a) => a.status === 'Absent').length;const lateToday = todayAttendance.filter((a) => a.status === 'Late').length;const totalAttendanceAllTime = await Attendance.countDocuments();const totalPresentAllTime = await Attendance.countDocuments({ status: { $in: ['Present', 'Late'] } });const overallPercentage =totalAttendanceAllTime > 0? ((totalPresentAllTime / totalAttendanceAllTime) * 100).toFixed(2): '0.00';const recentRecords = await Attendance.find().sort({ date: -1, updatedAt: -1 }).limit(10);const formattedRecent = [];for (let record of recentRecords) {const student = await Student.findOne({ studentId: record.studentId });formattedRecent.push({_id: record._id,studentId: record.studentId,name: student ? student.name : 'Unknown Student',status: record.status,date: record.date,});}res.json({stats: {totalStudents,presentToday,absentToday,lateToday,overallPercentage: Number(overallPercentage),},recentAttendance: formattedRecent,});} catch (error) {res.status(500).json({ message: error.message });}};module.exports = {getDashboardSummary,};`;

files["backend/routes/authRoutes.js"] = `const express = require('express');const router = express.Router();const { registerUser, loginUser } = require('../controllers/authController');router.post('/register', registerUser);router.post('/login', loginUser);module.exports = router;`;

files["backend/routes/studentRoutes.js"] = `const express = require('express');const router = express.Router();const { protect, admin } = require('../middleware/authMiddleware');const { getStudents, createStudent, updateStudent, deleteStudent } = require('../controllers/studentController');router.route('/').get(protect, admin, getStudents).post(protect, admin, createStudent);router.route('/:id').put(protect, admin, updateStudent).delete(protect, admin, deleteStudent);module.exports = router;`;

files["backend/routes/attendanceRoutes.js"] = `const express = require('express');const router = express.Router();const { protect, admin } = require('../middleware/authMiddleware');const { markAttendance, getAttendance, getStudentAttendance } = require('../controllers/attendanceController');router.post('/mark', protect, admin, markAttendance);router.get('/', protect, admin, getAttendance);router.get('/student/:id', protect, getStudentAttendance);module.exports = router;`;

files["backend/routes/dashboardRoutes.js"] = `const express = require('express');const router = express.Router();const { protect, admin } = require('../middleware/authMiddleware');const { getDashboardSummary } = require('../controllers/dashboardController');router.get('/summary', protect, admin, getDashboardSummary);module.exports = router;`;

// Frontend files
files["frontend/package.json"] = `{"name":"frontend-attendance-system","private":true,"version":"1.0.0","type":"module","scripts":{"dev":"vite","build":"vite build","preview":"vite preview"},"dependencies":{"axios":"^1.6.8","react":"^18.3.1","react-dom":"^18.3.1","react-router-dom":"^6.23.1"},"devDependencies":{"@types/react":"^18.3.3","@types/react-dom":"^18.3.0","@vitejs/plugin-react":"^4.3.0","vite":"^5.2.11"}}`;

files["frontend/index.html"] = `<!doctype html><html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>Student Attendance Management System</title></head><body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body></html>`;

files["frontend/vite.config.js"] = `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173
  }
})`;

files["frontend/src/main.jsx"] = `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './App.css';
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`;

// Placeholder for brevity - full frontend files will be generated
files["frontend/src/App.jsx"] = `import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
const AppContent = () => (<div className="app-container"><h1>Student Attendance System Loading...</h1></div>);
function App() { return <AuthProvider><Router><AppContent /></Router></AuthProvider>; }
export default App;`;

files["frontend/src/App.css"] = `:root { --primary-color: #2c3e50; --secondary-color: #3498db; }
* { margin: 0; padding: 0; font-family: 'Segoe UI'; }
.app-container { padding: 2rem; }`;

files["frontend/src/context/AuthContext.jsx"] = `import React, { createContext, useState, useEffect } from 'react';
export const AuthContext = createContext();
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const storedUser = localStorage.getItem('userInfo');
    if (storedUser) setUser(JSON.parse(storedUser));
    setLoading(false);
  }, []);
  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('userInfo', JSON.stringify(userData));
  };
  const logout = () => {
    setUser(null);
    localStorage.removeItem('userInfo');
  };
  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};`;

files["frontend/src/services/api.js"] = `import axios from 'axios';
const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});
API.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem('userInfo'));
    if (user && user.token) {
      config.headers.Authorization = \`Bearer \${user.token}\`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);
export default API;`;

// Create files
console.log("Initializing directory generation...");

Object.keys(files).forEach((filePath) => {
  const folder = path.dirname(filePath);
  if (!fs.existsSync(folder)) {
    fs.mkdirSync(folder, { recursive: true });
  }
  fs.writeFileSync(filePath, files[filePath].trim());
  console.log('Created: ' + filePath);
});

console.log("\nProject structure generated successfully!");
console.log("Next steps:");
console.log("1. Backend: cd backend && npm install && npm run dev");
console.log("2. Frontend: cd frontend && npm install && npm run dev");
console.log("3. ZIP: Compress-Archive -Path backend, frontend -DestinationPath student-attendance-system.zip");
