import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';
import DashboardCards from '../components/DashboardCards';
import ProfilePage from './ProfilePage';

const DashboardPage = () => {
  const { user } = useContext(AuthContext);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.role === 'admin') {
      const fetchSummary = async () => {
        try {
          const response = await API.get('/dashboard/summary');
          setSummary(response.data);
        } catch (err) {
          setError('Could not retrieve dashboard data summary.');
        } finally {
          setLoading(false);
        }
      };
      fetchSummary();
    } else {
      setLoading(false);
    }
  }, [user]);

  if (loading) {
    return <div className="page-wrapper">Loading dashboard assets...</div>;
  }

  // If user role is student, display their student profile view
  if (user && user.role === 'student') {
    return <ProfilePage />;
  }

  return (
    <div className="page-wrapper">
      <h2 className="mb-4">System Operational Dashboard</h2>
      {error && <div className="alert-error">{error}</div>}

      {summary && (
        <>
          <DashboardCards stats={summary.stats} />

          <h3 className="mb-4" style={{ marginTop: '2rem' }}>Recent Attendance Activity Log</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Academic ID</th>
                  <th>Student Name</th>
                  <th>Status State</th>
                  <th>Registered Date</th>
                </tr>
              </thead>
              <tbody>
                {summary.recentAttendance && summary.recentAttendance.length > 0 ? (
                  summary.recentAttendance.map((record) => (
                    <tr key={record._id}>
                      <td>{record.studentId}</td>
                      <td>{record.name}</td>
                      <td>
                        <span className={`tag tag-${record.status.toLowerCase()}`}>
                          {record.status}
                        </span>
                      </td>
                      <td>{new Date(record.date).toLocaleDateString()}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center' }}>
                      No attendance registers recorded today.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardPage;