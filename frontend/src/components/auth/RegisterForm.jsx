import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import toast from 'react-hot-toast';

const RegisterForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  const { register } = useAuth();

  const validate = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.length > 50) {
      newErrors.name = 'Name cannot exceed 50 characters';
    }
    
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) return;

    setLoading(true);
    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password
      });
      toast.success('Registration successful!');
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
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
            placeholder="Enter your name"
            value={formData.name}
            onChange={handleChange}
          />
        </div>
        {errors.name && <span className="form-error">{errors.name}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Email</label>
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
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
          />
        </div>
        {errors.email && <span className="form-error">{errors.email}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Password</label>
        <div className="relative">
          <FiLock 
            className="absolute" 
            style={{ left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} 
          />
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            className="form-input"
            style={{ paddingLeft: 40, paddingRight: 40 }}
            placeholder="Create a password"
            value={formData.password}
            onChange={handleChange}
          />
          <button
            type="button"
            className="absolute btn-ghost"
            style={{ right: 8, top: '50%', transform: 'translateY(-50%)', padding: 4 }}
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
          </button>
        </div>
        {errors.password && <span className="form-error">{errors.password}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Confirm Password</label>
        <div className="relative">
          <FiLock 
            className="absolute" 
            style={{ left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} 
          />
          <input
            type={showPassword ? 'text' : 'password'}
            name="confirmPassword"
            className="form-input"
            style={{ paddingLeft: 40 }}
            placeholder="Confirm your password"
            value={formData.confirmPassword}
            onChange={handleChange}
          />
        </div>
        {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
      </div>

      <button 
        type="submit" 
        className="btn btn-primary"
        disabled={loading}
      >
        {loading ? 'Creating account...' : 'Create Account'}
      </button>

      <div className="auth-footer">
        Already have an account? <Link to="/login">Sign in</Link>
      </div>
    </form>
  );
};

export default RegisterForm;
