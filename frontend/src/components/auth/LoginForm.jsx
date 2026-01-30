import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import toast from 'react-hot-toast';

const LoginForm = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  const { login } = useAuth();

  const validate = () => {
    const newErrors = {};
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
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
      await login(formData);
      toast.success('Login successful!');
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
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
            placeholder="Enter your password"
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

      <div className="d-flex justify-between align-center mb-4">
        <label className="d-flex align-center gap-2 cursor-pointer">
          <input type="checkbox" />
          <span className="text-sm text-muted">Remember me</span>
        </label>
        <Link to="/forgot-password" className="text-sm">
          Forgot password?
        </Link>
      </div>

      <button 
        type="submit" 
        className="btn btn-primary"
        disabled={loading}
      >
        {loading ? 'Signing in...' : 'Sign In'}
      </button>

      <div className="auth-footer">
        Don't have an account? <Link to="/register">Sign up</Link>
      </div>
    </form>
  );
};

export default LoginForm;
