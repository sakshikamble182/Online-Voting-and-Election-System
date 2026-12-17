import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { BallotIcon } from './Icons';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, isVoter, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-brand">
          <div className="nav-brand-logo">
            <BallotIcon size={18} />
          </div>
          <span className="nav-brand-text">ElectPortal</span>
        </Link>

        <div className="nav-links">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>

          {isAuthenticated && isVoter && (
            <>
              <NavLink to="/voter/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Dashboard
              </NavLink>
              <NavLink to="/voter/elections" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Elections
              </NavLink>
              <NavLink to="/voter/profile" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Profile
              </NavLink>
            </>
          )}

          {isAuthenticated && isAdmin && (
            <>
              <NavLink to="/admin/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Overview
              </NavLink>
              <NavLink to="/admin/elections" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Elections
              </NavLink>
              <NavLink to="/admin/candidates" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Candidates
              </NavLink>
              <NavLink to="/admin/voters" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Voters
              </NavLink>
            </>
          )}

          {isAuthenticated ? (
            <div className="nav-user-group">
              <span className={`badge-role ${isAdmin ? 'badge-admin' : 'badge-voter'}`}>
                {isAdmin ? 'Admin' : 'Voter'}
              </span>
              <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                {user?.name?.split(' ')[0]}
              </span>
              <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                Sign Out
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem', marginLeft: '0.5rem' }}>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
