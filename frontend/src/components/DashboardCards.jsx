import React from 'react';

const DashboardCards = ({ stats }) => {
  return (
    <div className="cards-grid">
      <div className="dashboard-card">
        <h3>Total Students</h3>
        <div className="value">{stats.totalStudents || 0}</div>
      </div>
      <div className="dashboard-card success">
        <h3>Present Today</h3>
        <div className="value">{stats.presentToday || 0}</div>
      </div>
      <div className="dashboard-card danger">
        <h3>Absent Today</h3>
        <div className="value">{stats.absentToday || 0}</div>
      </div>
      <div className="dashboard-card warning">
        <h3>Late Today</h3>
        <div className="value">{stats.lateToday || 0}</div>
      </div>
      <div className="dashboard-card" style={{ borderLeftColor: '#9b59b6' }}>
        <h3>Overall Rate</h3>
        <div className="value">{stats.overallPercentage ? `${stats.overallPercentage}%` : '0.00%'}</div>
      </div>
    </div>
  );
};

export default DashboardCards;