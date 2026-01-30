import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { FiSearch, FiBell, FiChevronDown, FiUser, FiSettings, FiLogOut } from 'react-icons/fi';
import NotificationBell from './NotificationBell';

const Header = ({ title }) => {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-left">
        {title && <h1 className="page-title">{title}</h1>}
      </div>

      <div className="header-right">
        <NotificationBell />

        <div className={`dropdown ${showUserMenu ? 'open' : ''}`} ref={userMenuRef}>
          <div 
            className="user-menu"
            onClick={() => setShowUserMenu(!showUserMenu)}
          >
            <div className="user-avatar">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} />
              ) : (
                user?.name?.charAt(0).toUpperCase()
              )}
            </div>
            <div className="user-info">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role}</div>
            </div>
            <FiChevronDown size={16} />
          </div>

          <div className="dropdown-menu">
            <Link to="/profile" className="dropdown-item">
              <FiUser />
              <span>Profile</span>
            </Link>
            <Link to="/profile" className="dropdown-item">
              <FiSettings />
              <span>Settings</span>
            </Link>
            <div className="dropdown-divider" />
            <button className="dropdown-item danger" onClick={handleLogout}>
              <FiLogOut />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
