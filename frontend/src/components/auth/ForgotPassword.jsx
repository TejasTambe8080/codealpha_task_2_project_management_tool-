import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email) {
      toast.error('Please enter your email');
      return;
    }

    setLoading(true);
    try {
      // Simulated API call - in real app, call the backend
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSent(true);
      toast.success('Password reset email sent!');
    } catch (error) {
      toast.error('Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="text-center">
        <div className="mb-4" style={{ fontSize: '4rem' }}>📧</div>
        <h3 className="mb-2">Check your email</h3>
        <p className="text-muted mb-4">
          We've sent a password reset link to<br />
          <strong>{email}</strong>
        </p>
        <Link to="/login" className="btn btn-primary">
          <FiArrowLeft />
          Back to login
        </Link>
      </div>
    );
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div className="text-center mb-4">
        <p className="text-muted">
          Enter your email address and we'll send you a link to reset your password.
        </p>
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
            className="form-input"
            style={{ paddingLeft: 40 }}
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
      </div>

      <button 
        type="submit" 
        className="btn btn-primary"
        disabled={loading}
      >
        {loading ? 'Sending...' : 'Send Reset Link'}
      </button>

      <div className="auth-footer">
        <Link to="/login" className="d-inline-flex align-center gap-2">
          <FiArrowLeft />
          Back to login
        </Link>
      </div>
    </form>
  );
};

export default ForgotPassword;
