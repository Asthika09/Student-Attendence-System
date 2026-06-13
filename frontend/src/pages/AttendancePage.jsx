import React, { useState, useEffect } from 'react';
import API from '../services/api';
import AttendanceTable from '../components/AttendanceTable';

const AttendancePage = () => {
  const [students, setStudents] = useState([]);
  const [attendanceMap, setAttendanceMap] = useState({});
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));
  const [department, setDepartment] = useState('');
  const [semester, setSemester] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchClassRecords = async () => {
    if (!department || !semester) {
      setStudents([]);
      return;
    }
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      // Fetch students in the selected class
      const studentsRes = await API.get('/students', { params: { department, semester } });
      setStudents(studentsRes.data);

      // Fetch any existing attendance for this class and date
      const attendanceRes = await API.get('/attendance', { params: { date, department, semester } });

      // Create a map of studentId -> status
      const initialMap = {};
      attendanceRes.data.forEach((record) => {
        initialMap[record.studentId] = record.status;
      });

      setAttendanceMap(initialMap);
    } catch (err) {
      setError('Could not retrieve class records for matching criteria.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClassRecords();
  }, [date, department, semester]);

  const handleStatusChange = (studentId, status) => {
    setAttendanceMap({ ...attendanceMap, [studentId]: status });
  };

  const handleSaveAttendance = async () => {
    const unMarked = students.filter((s) => !attendanceMap[s.studentId] || attendanceMap[s.studentId] === 'Unmarked');

    if (unMarked.length > 0) {
      if (!window.confirm(`You are saving attendance with ${unMarked.length} student(s) unmarked. Unmarked records default to Absent status. Continue?`)) {
        return;
      }
    }

    try {
      setError('');
      setSuccess('');
      const dataPayload = students.map((s) => ({
        studentId: s.studentId,
        status: attendanceMap[s.studentId] || 'Absent',
      }));

      await API.post('/attendance/mark', {
        date,
        attendanceData: dataPayload,
      });

      setSuccess('Attendance logs recorded successfully.');
      fetchClassRecords();
    } catch (err) {
      setError('An error occurred while saving the attendance records.');
    }
  };

  return (
    <div className="page-wrapper">
      <h2 className="mb-4">Mark Attendance</h2>
      {error && <div className="alert-error">{error}</div>}
      {success && <div style={{ backgroundColor: '#e8f8f0', color: '#2ecc71', padding: '0.75rem', borderRadius: '4px', marginBottom: '1rem' }}>{success}</div>}

      <div className="flex-row mb-4">
        <div style={{ flex: 1, minWidth: '200px' }}>
          <label style={{ fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}>Select Calendar Date</label>
          <input
            type="date"
            className="form-control"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <label style={{ fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}>Department</label>
          <input
            type="text"
            className="form-control"
            placeholder="e.g. Computer Science"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          />
        </div>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <label style={{ fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}>Semester</label>
          <select
            className="form-control"
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
          >
            <option value="">Select Semester</option>
            <option value="Semester 1">Semester 1</option>
            <option value="Semester 2">Semester 2</option>
            <option value="Semester 3">Semester 3</option>
            <option value="Semester 4">Semester 4</option>
            <option value="Semester 5">Semester 5</option>
            <option value="Semester 6">Semester 6</option>
            <option value="Semester 7">Semester 7</option>
            <option value="Semester 8">Semester 8</option>
          </select>
        </div>
      </div>

      {!department || !semester ? (
        <div style={{ background: '#edf2f7', padding: '2rem', textAlign: 'center', borderRadius: '8px' }}>
          Please select a Department and Semester to retrieve class lists.
        </div>
      ) : loading ? (
        <div>Retrieving operational student indexes...</div>
      ) : students.length > 0 ? (
        <>
          <AttendanceTable
            students={students}
            attendanceMap={attendanceMap}
            onStatusChange={handleStatusChange}
          />
          <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button onClick={handleSaveAttendance} className="btn btn-primary">
              Save Daily Attendance Log
            </button>
          </div>
        </>
      ) : (
        <div style={{ background: '#edf2f7', padding: '2rem', textAlign: 'center', borderRadius: '8px' }}>
          No registered student listings found matching the select criteria.
        </div>
      )}
    </div>
  );
};

export default AttendancePage;