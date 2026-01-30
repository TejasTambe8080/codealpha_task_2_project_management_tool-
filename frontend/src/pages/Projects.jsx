import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from '../components/common/Sidebar';
import Header from '../components/common/header';
import ProjectList from '../components/projects/ProjectList';
import ProjectForm from '../components/projects/ProjectForm';
import Modal from '../components/common/Modal';
import { projectService } from '../services/projectService';
import { FiPlus, FiSearch, FiFilter } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deleteProject, setDeleteProject] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      const data = await projectService.getProjects(params);
      setProjects(data);
    } catch (error) {
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleCreateProject = async (projectData) => {
    try {
      await projectService.createProject(projectData);
      setShowCreateModal(false);
      fetchProjects();
      toast.success('Project created successfully');
    } catch (error) {
      throw error;
    }
  };

  const handleUpdateProject = async (projectData) => {
    try {
      await projectService.updateProject(editingProject._id, projectData);
      setEditingProject(null);
      fetchProjects();
      toast.success('Project updated successfully');
    } catch (error) {
      throw error;
    }
  };

  const handleDeleteProject = async () => {
    try {
      await projectService.deleteProject(deleteProject._id);
      setDeleteProject(null);
      fetchProjects();
      toast.success('Project deleted successfully');
    } catch (error) {
      toast.error('Failed to delete project');
    }
  };

  const filteredProjects = projects.filter(project =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Header />
        <div className="page-container">
          {/* Page Header */}
          <div className="page-header">
            <div>
              <h1 className="page-title">Projects</h1>
              <p className="text-muted text-sm mt-1">
                Manage and organize your projects
              </p>
            </div>
            <button 
              className="btn btn-primary"
              onClick={() => setShowCreateModal(true)}
            >
              <FiPlus />
              New Project
            </button>
          </div>

          {/* Filters */}
          <div className="d-flex gap-4 mb-6">
            <div className="header-search flex-1" style={{ maxWidth: 400 }}>
              <FiSearch className="absolute" style={{ left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: 40, width: '100%' }}
                className="form-input"
              />
            </div>
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ width: 160 }}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {/* Projects List */}
          <ProjectList
            projects={filteredProjects}
            loading={loading}
            onEdit={setEditingProject}
            onDelete={setDeleteProject}
            onCreateNew={() => setShowCreateModal(true)}
          />

          {/* Create Project Modal */}
          <Modal
            isOpen={showCreateModal}
            onClose={() => setShowCreateModal(false)}
            title="Create New Project"
            size="lg"
          >
            <ProjectForm
              onSubmit={handleCreateProject}
              onCancel={() => setShowCreateModal(false)}
            />
          </Modal>

          {/* Edit Project Modal */}
          <Modal
            isOpen={!!editingProject}
            onClose={() => setEditingProject(null)}
            title="Edit Project"
            size="lg"
          >
            {editingProject && (
              <ProjectForm
                project={editingProject}
                onSubmit={handleUpdateProject}
                onCancel={() => setEditingProject(null)}
              />
            )}
          </Modal>

          {/* Delete Confirmation Modal */}
          <Modal
            isOpen={!!deleteProject}
            onClose={() => setDeleteProject(null)}
            title="Delete Project"
            showFooter
            footer={
              <>
                <button 
                  className="btn btn-secondary"
                  onClick={() => setDeleteProject(null)}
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
              <h4 className="mb-2">Delete "{deleteProject?.name}"?</h4>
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

export default Projects;
