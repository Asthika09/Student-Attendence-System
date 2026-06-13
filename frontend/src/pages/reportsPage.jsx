import React, { useState, useEffect } from 'react';
import API from '../services/api';

const ReportsPage = () => {
  const [department, setDepartment] = useState('');
  const [semester, setSemester] = useState('');
  const [students, setStudents] = useState([]);
  const [studentDetails, setStudentDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchClassReport = async () => {
    if (!department || !semester) return;
    try {
      setLoading(true);
      setError('');
      setStudentDetails(null);

      // Fetch students first
      const studentRes = await API.get('/students', { params: { department, semester } });
      const studentsList = studentRes.data;

      // Map statistics per student
      const reportData = [];
      for (const student of studentsList) {
        const reportRes = await API.get(`/attendance/student/${student.studentId}`);
        reportData.push({
          student,
          stats: reportRes.data.stats,
          history: reportRes.data.history,
        });
      }

      setStudents(reportData);
    } catch (err) {
      setError('Operational failure fetching target analytical summaries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClassReport();
  }, [department, semester]);

  const viewDetailedHistory = (data) => {
    setStudentDetails(data);
  };

  return (
    <div className="page-wrapper">
      <h2 className="mb-4">Attendance Reports & Analytics</h2>
      {error && <div className="alert-error">{error}</div>}

      <div className="flex-row mb-4">
        <div style={{ flex: 1, minWidth: '220px' }}>
          <label style={{ fontWeight: 600 }}>Department Filter</label>
          <input
            type="text"
            className="form-control"
            placeholder="e.g. Computer Science"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          />
        </div>
        <div style={{ flex: 1, minWidth: '220px' }}>
          <label style={{ fontWeight: 600 }}>Semester Filter</label>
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
          Select target Department and Semester filters to load report grids.
        </div>
      ) : loading ? (
        <div>Assembling analytics matrices...</div>
      ) : students.length > 0 ? (
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          <div className="table-container" style={{ flex: 2, minWidth: '450px', marginTop: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Total Days</th>
                  <th>Present</th>
                  <th>Rate</th>
                  <th style={{ textAlign: 'center' }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {students.map(({ student, stats, history }) => (
                  <tr key={student.studentId}>
                    <td>{student.studentId}</td>
                    <td>{student.name}</td>
                    <td>{stats.totalDays}</td>
                    <td>{stats.presentDays}</td>
                    <td>
                      <span
                        className="tag"
                        style={{
                          backgroundColor: stats.percentage >= 75 ? '#e8f8f0' : '#fde8e8',
                          color: stats.percentage >= 75 ? '#2ecc71' : '#e74c3c',
                        }}
                      >
                        {stats.percentage}%
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        onClick={() => viewDetailedHistory({ student, stats, history })}
                        className="btn btn-primary"
                        style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}
                      >
                        View Logs
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {studentDetails && (
            <div style={{ flex: 1, minWidth: '300px', background: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
              <h3 className="mb-4">Historical Records</h3>
              <div style={{ marginBottom: '1.2rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                <p><strong>Name:</strong> {studentDetails.student.name}</p>
                <p><strong>Academic ID:</strong> {studentDetails.student.studentId}</p>
                <p><strong>Total Classes:</strong> {studentDetails.stats.totalDays}</p>
                <p><strong>Calculated Attendance:</strong> {studentDetails.stats.percentage}%</p>
              </div>

              <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                {studentDetails.history.length > 0 ? (
                  studentDetails.history.map((h) => (
                    <div
                      key={h._id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        padding: '0.5rem 0',
                        borderBottom: '1px dashed var(--border-color)',
                      }}
                    >
                      <span>{new Date(h.date).toLocaleDateString()}</span>
                      <span className={`tag tag-${h.status.toLowerCase()}`}>{h.status}</span>
                    </div>
                  ))
                ) : (
                  <p>No registers available.</p>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div style={{ background: '#edf2f7', padding: '2rem', textAlign: 'center', borderRadius: '8px' }}>
          No records matching the selected parameters.
        </div>
      )}
    </div>
  );
};

export default ReportsPage;