import React from 'react';

const Loader = ({ fullScreen = false, size = 'md' }) => {
  const sizeClasses = {
    sm: { width: 24, height: 24 },
    md: { width: 40, height: 40 },
    lg: { width: 56, height: 56 }
  };

  const loaderStyle = sizeClasses[size] || sizeClasses.md;

  return (
    <div className={`loader-container ${fullScreen ? 'full-screen' : ''}`}>
      <div 
        className="loader" 
        style={{ width: loaderStyle.width, height: loaderStyle.height }}
      />
    </div>
  );
};

export default Loader;
