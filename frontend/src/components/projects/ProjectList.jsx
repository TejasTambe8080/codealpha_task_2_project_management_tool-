import React from 'react';
import ProjectCard from './ProjectCard';
import { FiFolder, FiPlus } from 'react-icons/fi';

const ProjectList = ({ projects, loading, onEdit, onDelete, onCreateNew }) => {
  if (loading) {
    return (
      <div className="d-grid grid-cols-3 gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
        {[1, 2, 3].map((n) => (
          <div key={n} className="card">
            <div className="card-body">
              <div className="skeleton" style={{ height: 24, width: '60%', marginBottom: 12, backgroundColor: 'var(--gray-200)', borderRadius: 4 }} />
              <div className="skeleton" style={{ height: 16, width: '100%', marginBottom: 8, backgroundColor: 'var(--gray-100)', borderRadius: 4 }} />
              <div className="skeleton" style={{ height: 16, width: '80%', marginBottom: 16, backgroundColor: 'var(--gray-100)', borderRadius: 4 }} />
              <div className="skeleton" style={{ height: 8, width: '100%', marginBottom: 16, backgroundColor: 'var(--gray-200)', borderRadius: 4 }} />
              <div className="d-flex justify-between">
                <div className="skeleton" style={{ height: 28, width: 100, backgroundColor: 'var(--gray-100)', borderRadius: 4 }} />
                <div className="skeleton" style={{ height: 28, width: 60, backgroundColor: 'var(--gray-100)', borderRadius: 14 }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <FiFolder />
        </div>
        <h3 className="empty-state-title">No projects yet</h3>
        <p className="empty-state-text">
          Create your first project to start organizing tasks and collaborating with your team.
        </p>
        <button className="btn btn-primary" onClick={onCreateNew}>
          <FiPlus />
          Create Project
        </button>
      </div>
    );
  }

  return (
    <div className="d-grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
      {projects.map((project) => (
        <ProjectCard
          key={project._id}
          project={project}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

export default ProjectList;
