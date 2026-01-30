import React, { useState, useEffect } from 'react';
import { projectService } from '../../services/projectService';
import { FiX, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ProjectForm = ({ project, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: '#6366f1',
    dueDate: '',
    members: []
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const colorOptions = [
    '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e',
    '#f59e0b', '#10b981', '#06b6d4', '#3b82f6'
  ];

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name || '',
        description: project.description || '',
        color: project.color || '#6366f1',
        dueDate: project.dueDate ? project.dueDate.split('T')[0] : '',
        members: project.members || []
      });
    }
  }, [project]);

  useEffect(() => {
    const searchUsers = async () => {
      if (searchQuery.length < 2) {
        setSearchResults([]);
        return;
      }

      setSearching(true);
      try {
        const users = await projectService.searchUsers(searchQuery);
        // Filter out already added members
        const memberIds = formData.members.map(m => m.user?._id || m.user);
        setSearchResults(users.filter(u => !memberIds.includes(u._id)));
      } catch (error) {
        console.error('Error searching users:', error);
      } finally {
        setSearching(false);
      }
    };

    const debounce = setTimeout(searchUsers, 300);
    return () => clearTimeout(debounce);
  }, [searchQuery, formData.members]);

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Project name is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const addMember = (user) => {
    setFormData(prev => ({
      ...prev,
      members: [...prev.members, { user, role: 'member' }]
    }));
    setSearchQuery('');
    setSearchResults([]);
  };

  const removeMember = (userId) => {
    setFormData(prev => ({
      ...prev,
      members: prev.members.filter(m => (m.user?._id || m.user) !== userId)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) return;

    setLoading(true);
    try {
      const submitData = {
        ...formData,
        members: formData.members.map(m => ({
          user: m.user?._id || m.user,
          role: m.role
        }))
      };
      await onSubmit(submitData);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Project Name *</label>
        <input
          type="text"
          name="name"
          className="form-input"
          placeholder="Enter project name"
          value={formData.name}
          onChange={handleChange}
        />
        {errors.name && <span className="form-error">{errors.name}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Description</label>
        <textarea
          name="description"
          className="form-textarea"
          placeholder="Describe your project..."
          value={formData.description}
          onChange={handleChange}
          rows={3}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Color</label>
        <div className="d-flex gap-2">
          {colorOptions.map((color) => (
            <button
              key={color}
              type="button"
              className="rounded-full transition"
              style={{
                width: 32,
                height: 32,
                backgroundColor: color,
                border: formData.color === color ? '3px solid var(--gray-900)' : '3px solid transparent',
                cursor: 'pointer'
              }}
              onClick={() => setFormData(prev => ({ ...prev, color }))}
            />
          ))}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Due Date</label>
        <input
          type="date"
          name="dueDate"
          className="form-input"
          value={formData.dueDate}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Team Members</label>
        <div className="relative">
          <FiSearch 
            className="absolute" 
            style={{ left: 12, top: 11, color: 'var(--gray-400)' }} 
          />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: 40 }}
            placeholder="Search users by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        {searchResults.length > 0 && (
          <div className="border rounded mt-1" style={{ maxHeight: 200, overflowY: 'auto' }}>
            {searchResults.map((user) => (
              <div
                key={user._id}
                className="d-flex align-center gap-3 p-3 cursor-pointer transition"
                style={{ borderBottom: '1px solid var(--gray-100)' }}
                onClick={() => addMember(user)}
              >
                <div 
                  className="user-avatar"
                  style={{ width: 32, height: 32 }}
                >
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} />
                  ) : (
                    user.name.charAt(0).toUpperCase()
                  )}
                </div>
                <div>
                  <div className="font-medium text-sm">{user.name}</div>
                  <div className="text-xs text-muted">{user.email}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {formData.members.length > 0 && (
          <div className="mt-3 d-flex flex-wrap gap-2">
            {formData.members.map((member) => {
              const user = member.user || member;
              const userId = user._id || user;
              const userName = user.name || 'Unknown';
              
              return (
                <div
                  key={userId}
                  className="d-flex align-center gap-2 bg-gray-100 rounded-full pl-1 pr-2 py-1"
                >
                  <div 
                    className="user-avatar"
                    style={{ width: 24, height: 24, fontSize: '0.625rem' }}
                  >
                    {user.avatar ? (
                      <img src={user.avatar} alt={userName} />
                    ) : (
                      userName.charAt(0).toUpperCase()
                    )}
                  </div>
                  <span className="text-sm">{userName}</span>
                  <button
                    type="button"
                    className="btn-ghost rounded-full p-0"
                    style={{ width: 18, height: 18 }}
                    onClick={() => removeMember(userId)}
                  >
                    <FiX size={12} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="d-flex justify-end gap-3 mt-5">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving...' : project ? 'Update Project' : 'Create Project'}
        </button>
      </div>
    </form>
  );
};

export default ProjectForm;
