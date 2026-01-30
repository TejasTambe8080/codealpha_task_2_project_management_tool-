import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Sidebar from '../components/common/Sidebar';
import Header from '../components/common/header';
import ProjectBoard from '../components/projects/ProjectBoard';
import ProjectForm from '../components/projects/ProjectForm';
import Modal from '../components/common/Modal';
import Loader from '../components/common/Loader';
import { projectService } from '../services/projectService';
import { useSocket } from '../context/SocketContext';
import { FiSettings, FiUsers, FiArrowLeft, FiPlus, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [showMembers, setShowMembers] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  const { socket } = useSocket();

  const fetchProject = useCallback(async () => {
    try {
      setLoading(true);
      const data = await projectService.getProject(id);
      setProject(data);
    } catch (error) {
      toast.error('Failed to load project');
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  useEffect(() => {
    if (socket && project) {
      const handleProjectUpdated = (updatedProject) => {
        if (updatedProject._id === project._id) {
          setProject(updatedProject);
        }
      };

      socket.on('project:updated', handleProjectUpdated);

      return () => {
        socket.off('project:updated', handleProjectUpdated);
      };
    }
  }, [socket, project]);

  const handleUpdateProject = async (projectData) => {
    try {
      const updated = await projectService.updateProject(id, projectData);
      setProject(updated);
      setShowSettings(false);
      toast.success('Project updated successfully');
    } catch (error) {
      throw error;
    }
  };

  const handleDeleteProject = async () => {
    try {
      await projectService.deleteProject(id);
      toast.success('Project deleted successfully');
      navigate('/projects');
    } catch (error) {
      toast.error('Failed to delete project');
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      const updated = await projectService.removeMember(id, userId);
      setProject(updated);
      toast.success('Member removed');
    } catch (error) {
      toast.error('Failed to remove member');
    }
  };

  if (loading) {
    return (
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <Header />
          <Loader />
        </main>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <Header />
          <div className="page-container">
            <div className="text-center py-10">
              <h3>Project not found</h3>
              <Link to="/projects" className="btn btn-primary mt-4">
                Back to Projects
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Header />
        <div className="page-container">
          {/* Project Header */}
          <div className="d-flex justify-between align-center mb-6">
            <div className="d-flex align-center gap-4">
              <Link to="/projects" className="btn btn-ghost btn-icon">
                <FiArrowLeft size={20} />
              </Link>
              <div>
                <div className="d-flex align-center gap-2">
                  <div
                    className="rounded"
                    style={{
                      width: 16,
                      height: 16,
                      backgroundColor: project.color
                    }}
                  />
                  <h1 className="page-title">{project.name}</h1>
                  <span className={`badge badge-${project.status === 'completed' ? 'success' : project.status === 'archived' ? 'gray' : 'primary'}`}>
                    {project.status}
                  </span>
                </div>
                {project.description && (
                  <p className="text-muted text-sm mt-1">{project.description}</p>
                )}
              </div>
            </div>

            <div className="d-flex align-center gap-2">
              {/* Members */}
              <button 
                className="btn btn-secondary d-flex align-center gap-2"
                onClick={() => setShowMembers(true)}
              >
                <FiUsers size={16} />
                <span>{project.members?.length || 0} Members</span>
              </button>

              {/* Settings */}
              <button 
                className="btn btn-ghost btn-icon"
                onClick={() => setShowSettings(true)}
              >
                <FiSettings size={20} />
              </button>
            </div>
          </div>

          {/* Project Board */}
          <ProjectBoard project={project} />

          {/* Settings Modal */}
          <Modal
            isOpen={showSettings}
            onClose={() => setShowSettings(false)}
            title="Project Settings"
            size="lg"
          >
            <ProjectForm
              project={project}
              onSubmit={handleUpdateProject}
              onCancel={() => setShowSettings(false)}
            />
            <div className="border-t mt-6 pt-6">
              <h5 className="text-danger font-medium mb-3">Danger Zone</h5>
              <button 
                className="btn btn-danger"
                onClick={() => {
                  setShowSettings(false);
                  setShowDeleteConfirm(true);
                }}
              >
                <FiTrash2 />
                Delete Project
              </button>
            </div>
          </Modal>

          {/* Members Modal */}
          <Modal
            isOpen={showMembers}
            onClose={() => setShowMembers(false)}
            title="Project Members"
          >
            <div className="mb-4">
              {project.members?.map((member) => {
                const user = member.user || member;
                return (
                  <div 
                    key={user._id} 
                    className="d-flex align-center justify-between py-3 border-b"
                  >
                    <div className="d-flex align-center gap-3">
                      <div 
                        className="user-avatar"
                        style={{ width: 40, height: 40 }}
                      >
                        {user.avatar ? (
                          <img src={user.avatar} alt={user.name} />
                        ) : (
                          user.name?.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div>
                        <div className="font-medium">{user.name}</div>
                        <div className="text-sm text-muted">{user.email}</div>
                      </div>
                    </div>
                    <div className="d-flex align-center gap-2">
                      <span className={`badge ${member.role === 'admin' ? 'badge-primary' : 'badge-gray'}`}>
                        {member.role}
                      </span>
                      {project.owner?._id !== user._id && member.role !== 'admin' && (
                        <button
                          className="btn btn-ghost btn-icon text-danger"
                          onClick={() => handleRemoveMember(user._id)}
                        >
                          <FiTrash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Modal>

          {/* Delete Confirmation Modal */}
          <Modal
            isOpen={showDeleteConfirm}
            onClose={() => setShowDeleteConfirm(false)}
            title="Delete Project"
            showFooter
            footer={
              <>
                <button 
                  className="btn btn-secondary"
                  onClick={() => setShowDeleteConfirm(false)}
                >
                  Cancel
                </button>
                <button 
                  className="btn btn-danger"
                  onClick={handleDeleteProject}
                >
                  Delete
                </button>
              </>
            }
          >
            <div className="text-center py-4">
              <div className="mb-4" style={{ fontSize: '3rem' }}>⚠️</div>
              <h4 className="mb-2">Delete "{project.name}"?</h4>
              <p className="text-muted">
                This action cannot be undone. All tasks, comments, and data associated with this project will be permanently deleted.
              </p>
            </div>
          </Modal>
        </div>
      </main>
    </div>
  );
};

export default ProjectDetail;
