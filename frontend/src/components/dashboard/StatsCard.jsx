import React from 'react';

const StatsCard = ({ title, value, icon: Icon, color = 'primary', trend, trendUp }) => {
  const colorClasses = {
    primary: { bg: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)' },
    success: { bg: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' },
    warning: { bg: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' },
    danger: { bg: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' },
    info: { bg: 'rgba(6, 182, 212, 0.1)', color: 'var(--info)' }
  };

  const colorStyle = colorClasses[color] || colorClasses.primary;

  return (
    <div className="card">
      <div className="card-body">
        <div className="d-flex justify-between align-start">
          <div>
            <p className="text-sm text-muted mb-1">{title}</p>
            <h3 className="mb-0" style={{ fontSize: '1.75rem', fontWeight: 700 }}>
              {value}
            </h3>
            {trend && (
              <p className={`text-sm mt-2 ${trendUp ? 'text-success' : 'text-danger'}`}>
                {trendUp ? '↑' : '↓'} {trend}
              </p>
            )}
          </div>
          {Icon && (
            <div 
              className="d-flex align-center justify-center rounded-lg"
              style={{ 
                width: 48, 
                height: 48, 
                backgroundColor: colorStyle.bg,
                color: colorStyle.color
              }}
            >
              <Icon size={24} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
