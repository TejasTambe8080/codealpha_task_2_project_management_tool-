import React from 'react';
import { Link } from 'react-router-dom';
import { FiMoreVertical, FiUsers, FiCalendar, FiCheckCircle } from 'react-icons/fi';
import { format } from 'date-fns';

const ProjectCard = ({ project, onEdit, onDelete }) => {
  const [showMenu, setShowMenu] = React.useState(false);
  const menuRef = React.useRef(null);

  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const completionRate = project.taskCounts?.total > 0
    ? Math.round((project.taskCounts.completed / project.taskCounts.total) * 100)
    : 0;

  return (
    <div className="card" style={{ borderTop: `4px solid ${project.color || '#6366f1'}` }}>
      <div className="card-body">
        <div className="d-flex justify-between align-start mb-3">
          <Link to={`/projects/${project._id}`}>
            <h4 className="mb-1" style={{ fontSize: '1.125rem' }}>{project.name}</h4>
          </Link>
          
          <div className="dropdown" ref={menuRef}>
            <button 
              className="btn btn-icon btn-ghost"
              onClick={() => setShowMenu(!showMenu)}
            >
              <FiMoreVertical />
            </button>
            {showMenu && (
              <div className="dropdown-menu" style={{ opacity: 1, visibility: 'visible', transform: 'none' }}>
                <button className="dropdown-item" onClick={() => { setShowMenu(false); onEdit(project); }}>
                  Edit
                </button>
                <button className="dropdown-item danger" onClick={() => { setShowMenu(false); onDelete(project); }}>
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>

        {project.description && (
          <p className="text-muted text-sm mb-3 truncate" style={{ WebkitLineClamp: 2 }}>
            {project.description}
          </p>
        )}

        <div className="mb-3">
          <div className="d-flex justify-between align-center mb-1">
            <span className="text-xs text-muted">Progress</span>
            <span className="text-xs font-medium">{completionRate}%</span>
          </div>
          <div 
            className="rounded-full overflow-hidden"
            style={{ height: 6, backgroundColor: 'var(--gray-200)' }}
          >
            <div 
              className="rounded-full transition"
              style={{ 
                width: `${completionRate}%`, 
                height: '100%', 
                backgroundColor: project.color || 'var(--primary)'
              }}
            />
          </div>
        </div>

        <div className="d-flex justify-between align-center text-sm">
          <div className="d-flex align-center gap-3 text-muted">
            <span className="d-flex align-center gap-1">
              <FiUsers size={14} />
              {project.members?.length || 0}
            </span>
            <span className="d-flex align-center gap-1">
              <FiCheckCircle size={14} />
              {project.taskCounts?.completed || 0}/{project.taskCounts?.total || 0}
            </span>
          </div>
          
          {project.dueDate && (
            <span className="d-flex align-center gap-1 text-muted">
              <FiCalendar size={14} />
              {format(new Date(project.dueDate), 'MMM d')}
            </span>
          )}
        </div>

        <div className="mt-3 pt-3 border-t d-flex align-center">
          <div className="avatar-group">
            {project.members?.slice(0, 4).map((member) => (
              <div 
                key={member.user?._id || member._id} 
                className="user-avatar"
                style={{ width: 28, height: 28, fontSize: '0.75rem' }}
                title={member.user?.name || member.name}
              >
                {member.user?.avatar ? (
                  <img src={member.user.avatar} alt={member.user.name} />
                ) : (
                  (member.user?.name || member.name)?.charAt(0).toUpperCase()
                )}
              </div>
            ))}
            {project.members?.length > 4 && (
              <div 
                className="user-avatar avatar-more"
                style={{ width: 28, height: 28, fontSize: '0.625rem' }}
              >
                +{project.members.length - 4}
              </div>
            )}
          </div>
          
          <span className={`badge ml-auto badge-${project.status === 'completed' ? 'success' : project.status === 'archived' ? 'gray' : 'primary'}`}>
            {project.status}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
