import React from 'react';
import LoginForm from '../components/auth/LoginForm';
import { FiTrello } from 'react-icons/fi';

const Login = () => {
  return (
    <div className="auth-layout">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo d-flex align-center justify-center gap-2">
            <FiTrello size={32} />
            <span>ProjectFlow</span>
          </div>
          <p className="auth-subtitle">Sign in to your account</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
};

export default Login;
