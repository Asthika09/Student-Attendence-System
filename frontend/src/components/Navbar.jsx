import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar-header">
      <h1>Student Attendance Management System</h1>
      {user && (
        <div className="navbar-user-info">
          <span>
            Welcome, <strong>{user.name}</strong> ({user.role})
          </span>
          <button onClick={handleLogout} className="btn btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem' }}>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;