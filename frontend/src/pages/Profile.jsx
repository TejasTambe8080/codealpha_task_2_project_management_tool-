import React, { useState } from 'react';
import Sidebar from '../components/common/Sidebar';
import Header from '../components/common/header';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { FiUser, FiMail, FiLock, FiSave, FiCamera } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    avatar: user?.avatar || ''
  });
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    
    if (!profileData.name.trim()) {
      setErrors({ name: 'Name is required' });
      return;
    }

    setLoading(true);
    try {
      const response = await api.put('/users/profile', profileData);
      updateUser(response.data);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    const newErrors = {};
    if (!passwordData.currentPassword) {
      newErrors.currentPassword = 'Current password is required';
    }
    if (!passwordData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (passwordData.newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters';
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      await api.put('/auth/password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      toast.success('Password updated successfully');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Header />
        <div className="page-container">
          <div className="page-header">
            <h1 className="page-title">Settings</h1>
          </div>

          <div className="d-flex gap-6">
            {/* Sidebar */}
            <div style={{ width: 220 }}>
              <nav className="card p-2">
                <button
                  className={`sidebar-link w-full ${activeTab === 'profile' ? 'active' : ''}`}
                  onClick={() => setActiveTab('profile')}
                >
                  <FiUser />
                  Profile
                </button>
                <button
                  className={`sidebar-link w-full ${activeTab === 'password' ? 'active' : ''}`}
                  onClick={() => setActiveTab('password')}
                >
                  <FiLock />
                  Password
                </button>
              </nav>
            </div>

            {/* Content */}
            <div className="flex-1">
              {activeTab === 'profile' && (
                <div className="card">
                  <div className="card-header">
                    <h4 className="card-title">Profile Information</h4>
                  </div>
                  <div className="card-body">
                    <form onSubmit={handleProfileSubmit}>
                      {/* Avatar */}
                      <div className="mb-6 d-flex align-center gap-4">
                        <div 
                          className="user-avatar"
                          style={{ width: 80, height: 80, fontSize: '2rem' }}
                        >
                          {user?.avatar ? (
                            <img src={user.avatar} alt={user.name} />
                          ) : (
                            user?.name?.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div>
                          <h4 className="mb-1">{user?.name}</h4>
                          <p className="text-sm text-muted">{user?.email}</p>
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <div className="relative">
                          <FiUser 
                            className="absolute" 
                            style={{ left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} 
                          />
                          <input
                            type="text"
                            name="name"
                            className="form-input"
                            style={{ paddingLeft: 40 }}
                            value={profileData.name}
                            onChange={handleProfileChange}
                          />
                        </div>
                        {errors.name && <span className="form-error">{errors.name}</span>}
                      </div>

                      <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <div className="relative">
                          <FiMail 
                            className="absolute" 
                            style={{ left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} 
                          />
                          <input
                            type="email"
                            name="email"
                            className="form-input"
                            style={{ paddingLeft: 40 }}
                            value={profileData.email}
                            onChange={handleProfileChange}
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Avatar URL</label>
                        <input
                          type="text"
                          name="avatar"
                          className="form-input"
                          placeholder="https://example.com/avatar.jpg"
                          value={profileData.avatar}
                          onChange={handleProfileChange}
                        />
                        <p className="text-xs text-muted mt-1">
                          Enter a URL to your profile picture
                        </p>
                      </div>

                      <button 
                        type="submit" 
                        className="btn btn-primary"
                        disabled={loading}
                      >
                        <FiSave size={16} />
                        {loading ? 'Saving...' : 'Save Changes'}
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {activeTab === 'password' && (
                <div className="card">
                  <div className="card-header">
                    <h4 className="card-title">Change Password</h4>
                  </div>
                  <div className="card-body">
                    <form onSubmit={handlePasswordSubmit}>
                      <div className="form-group">
                        <label className="form-label">Current Password</label>
                        <input
                          type="password"
                          name="currentPassword"
                          className="form-input"
                          value={passwordData.currentPassword}
                          onChange={handlePasswordChange}
                        />
                        {errors.currentPassword && (
                          <span className="form-error">{errors.currentPassword}</span>
                        )}
                      </div>

                      <div className="form-group">
                        <label className="form-label">New Password</label>
                        <input
                          type="password"
                          name="newPassword"
                          className="form-input"
                          value={passwordData.newPassword}
                          onChange={handlePasswordChange}
                        />
                        {errors.newPassword && (
                          <span className="form-error">{errors.newPassword}</span>
                        )}
                      </div>

                      <div className="form-group">
                        <label className="form-label">Confirm New Password</label>
                        <input
                          type="password"
                          name="confirmPassword"
                          className="form-input"
                          value={passwordData.confirmPassword}
                          onChange={handlePasswordChange}
                        />
                        {errors.confirmPassword && (
                          <span className="form-error">{errors.confirmPassword}</span>
                        )}
                      </div>

                      <button 
                        type="submit" 
                        className="btn btn-primary"
                        disabled={loading}
                      >
                        <FiLock size={16} />
                        {loading ? 'Updating...' : 'Update Password'}
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Profile;
