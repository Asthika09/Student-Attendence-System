import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Sidebar = () => {
  const { user } = useContext(AuthContext);

  if (!user) return null;

  return (
    <aside className="sidebar-nav">
      {user.role === 'admin' ? (
        <>
          <NavLink to="/" className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')} end>
            Dashboard
          </NavLink>
          <NavLink to="/students" className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}>
            Manage Students
          </NavLink>
          <NavLink to="/attendance" className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}>
            Mark Attendance
          </NavLink>
          <NavLink to="/reports" className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}>
            Attendance Reports
          </NavLink>
        </>
      ) : (
        <>
          <NavLink to="/" className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')} end>
            My Profile
          </NavLink>
        </>
      )}
    </aside>
  );
};

export default Sidebar;