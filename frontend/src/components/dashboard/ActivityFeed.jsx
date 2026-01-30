import React from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { FiFolder, FiCheckSquare, FiMessageSquare, FiUserPlus } from 'react-icons/fi';

const ActivityFeed = ({ activities = [], loading }) => {
  const getActivityIcon = (type) => {
    switch (type) {
      case 'project_created':
      case 'project_updated':
        return <FiFolder />;
      case 'task_created':
      case 'task_completed':
        return <FiCheckSquare />;
      case 'comment_added':
        return <FiMessageSquare />;
      case 'member_added':
        return <FiUserPlus />;
      default:
        return <FiCheckSquare />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'project_created':
        return 'var(--primary)';
      case 'task_completed':
        return 'var(--success)';
      case 'comment_added':
        return 'var(--info)';
      case 'member_added':
        return 'var(--warning)';
      default:
        return 'var(--gray-500)';
    }
  };

  if (loading) {
    return (
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Recent Activity</h4>
        </div>
        <div className="card-body">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="d-flex gap-3 mb-4">
              <div 
                className="skeleton rounded-full"
                style={{ width: 40, height: 40, backgroundColor: 'var(--gray-200)', flexShrink: 0 }}
              />
              <div className="flex-1">
                <div 
                  className="skeleton"
                  style={{ height: 16, width: '80%', marginBottom: 8, backgroundColor: 'var(--gray-200)', borderRadius: 4 }}
                />
                <div 
                  className="skeleton"
                  style={{ height: 12, width: '40%', backgroundColor: 'var(--gray-100)', borderRadius: 4 }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Generate sample activities if none provided
  const sampleActivities = activities.length > 0 ? activities : [
    {
      id: 1,
      type: 'task_completed',
      message: 'You completed "Update API documentation"',
      project: { _id: '1', name: 'Website Redesign' },
      createdAt: new Date(Date.now() - 1000 * 60 * 30)
    },
    {
      id: 2,
      type: 'comment_added',
      message: 'New comment on "Fix login bug"',
      project: { _id: '2', name: 'Mobile App' },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2)
    },
    {
      id: 3,
      type: 'project_created',
      message: 'New project "Q1 Marketing" created',
      project: { _id: '3', name: 'Q1 Marketing' },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5)
    },
    {
      id: 4,
      type: 'member_added',
      message: 'John Doe joined "Website Redesign"',
      project: { _id: '1', name: 'Website Redesign' },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24)
    }
  ];

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Recent Activity</h4>
        <Link to="/projects" className="text-sm text-primary">View all</Link>
      </div>
      <div className="card-body">
        {sampleActivities.length === 0 ? (
          <div className="text-center py-4 text-muted">
            <p>No recent activity</p>
          </div>
        ) : (
          <div className="activity-list">
            {sampleActivities.map((activity, index) => (
              <div 
                key={activity.id || index} 
                className="d-flex gap-3 mb-4 pb-4"
                style={{ borderBottom: index < sampleActivities.length - 1 ? '1px solid var(--gray-100)' : 'none' }}
              >
                <div 
                  className="d-flex align-center justify-center rounded-full flex-shrink-0"
                  style={{ 
                    width: 40, 
                    height: 40, 
                    backgroundColor: getActivityColor(activity.type) + '20',
                    color: getActivityColor(activity.type)
                  }}
                >
                  {getActivityIcon(activity.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm mb-1">{activity.message}</p>
                  <div className="d-flex align-center gap-2 text-xs text-muted">
                    {activity.project && (
                      <>
                        <Link 
                          to={`/projects/${activity.project._id}`}
                          className="text-primary"
                        >
                          {activity.project.name}
                        </Link>
                        <span>•</span>
                      </>
                    )}
                    <span>
                      {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityFeed;
