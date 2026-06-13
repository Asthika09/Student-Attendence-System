import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';

const ProfilePage = () => {
  const { user } = useContext(AuthContext);
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        // Uses student email credentials to find and load corresponding profiles
        const response = await API.get(`/attendance/student/${user.email}`);
        setProfileData(response.data);
      } catch (err) {
        setError('Could not retrieve academic profiles.');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchProfile();
    }
  }, [user]);

  if (loading) {
    return <div className="page-wrapper">Loading user profile assets...</div>;
  }

  if (error || !profileData) {
    return (
      <div className="page-wrapper">
        <div className="alert-error">{error || 'No academic profile found for your login credentials.'}</div>
      </div>
    );
  }

  const { student, stats, history } = profileData;

  return (
    <div className="page-wrapper">
      <h2 className="mb-4">My Student Profile</h2>

      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
        <div style={{ flex: 1, minWidth: '300px', background: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
          <h3 className="mb-4" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Personal Details</h3>
          <p style={{ margin: '0.75rem 0' }}><strong>Full Name:</strong> {student.name}</p>
          <p style={{ margin: '0.75rem 0' }}><strong>Registered Email:</strong> {student.email}</p>
          <p style={{ margin: '0.75rem 0' }}><strong>Student ID:</strong> {student.studentId}</p>
          <p style={{ margin: '0.75rem 0' }}><strong>Department:</strong> {student.department}</p>
          <p style={{ margin: '0.75rem 0' }}><strong>Active Semester:</strong> {student.semester}</p>
        </div>

        <div style={{ flex: 1, minWidth: '300px', background: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
          <h3 className="mb-4" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Summary Statistics</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
            <div style={{ background: '#f8f9fa', padding: '1rem', borderRadius: '6px', textAlign: 'center' }}>
              <span style={{ fontSize: '0.85rem', color: '#718096', textTransform: 'uppercase' }}>Classes Tallied</span>
              <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.totalDays}</p>
            </div>
            <div style={{ background: '#e8f8f0', padding: '1rem', borderRadius: '6px', textAlign: 'center' }}>
              <span style={{ fontSize: '0.85rem', color: '#2ecc71', textTransform: 'uppercase' }}>Present Marks</span>
              <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2ecc71' }}>{stats.presentDays}</p>
            </div>
            <div style={{ background: '#fde8e8', padding: '1rem', borderRadius: '6px', textAlign: 'center' }}>
              <span style={{ fontSize: '0.85rem', color: '#e74c3c', textTransform: 'uppercase' }}>Absent Marks</span>
              <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#e74c3c' }}>{stats.absentDays}</p>
            </div>
            <div style={{ background: '#fef9e7', padding: '1rem', borderRadius: '6px', textAlign: 'center' }}>
              <span style={{ fontSize: '0.85rem', color: '#f1c40f', textTransform: 'uppercase' }}>Late Marks</span>
              <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f1c40f' }}>{stats.lateDays}</p>
            </div>
          </div>
          <div style={{ background: '#edf2f7', padding: '1rem', borderRadius: '6px', textAlign: 'center', marginTop: '1rem' }}>
            <span style={{ fontSize: '0.9rem', color: '#4a5568', fontWeight: 'bold' }}>Attendance Compliance Metric</span>
            <p style={{ fontSize: '1.8rem', fontWeight: 'bold', color: stats.percentage >= 75 ? '#2ecc71' : '#e74c3c' }}>
              {stats.percentage}%
            </p>
          </div>
        </div>
      </div>

      <h3 className="mb-4">My Attendance Log History</h3>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Date Marked</th>
              <th>Status Condition</th>
            </tr>
          </thead>
          <tbody>
            {history.length > 0 ? (
              history.map((record) => (
                <tr key={record._id}>
                  <td>{new Date(record.date).toLocaleDateString()}</td>
                  <td>
                    <span className={`tag tag-${record.status.toLowerCase()}`}>
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="2" style={{ textAlign: 'center' }}>
                  No historical records are logged for your profile.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProfilePage;