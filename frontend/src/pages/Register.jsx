import React from 'react';
import RegisterForm from '../components/auth/RegisterForm';
import { FiTrello } from 'react-icons/fi';

const Register = () => {
  return (
    <div className="auth-layout">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo d-flex align-center justify-center gap-2">
            <FiTrello size={32} />
            <span>ProjectFlow</span>
          </div>
          <p className="auth-subtitle">Create your account</p>
        </div>
        <RegisterForm />
      </div>
    </div>
  );
};

export default Register;
