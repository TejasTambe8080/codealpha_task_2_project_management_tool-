import React, { useState, useEffect } from 'react';
import { FiX, FiPlus } from 'react-icons/fi';

const TaskForm = ({ task, project, defaultColumn = 'To Do', onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    column: defaultColumn,
    priority: 'medium',
    assignees: [],
    dueDate: '',
    labels: [],
    checklist: []
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [newChecklistItem, setNewChecklistItem] = useState('');
  const [newLabel, setNewLabel] = useState({ name: '', color: '#6366f1' });

  const labelColors = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        column: task.column || defaultColumn,
        priority: task.priority || 'medium',
        assignees: task.assignees?.map(a => a._id) || [],
        dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
        labels: task.labels || [],
        checklist: task.checklist || []
      });
    }
  }, [task, defaultColumn]);

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) {
      newErrors.title = 'Task title is required';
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

  const toggleAssignee = (userId) => {
    setFormData(prev => ({
      ...prev,
      assignees: prev.assignees.includes(userId)
        ? prev.assignees.filter(id => id !== userId)
        : [...prev.assignees, userId]
    }));
  };

  const addChecklistItem = () => {
    if (newChecklistItem.trim()) {
      setFormData(prev => ({
        ...prev,
        checklist: [...prev.checklist, { text: newChecklistItem.trim(), completed: false }]
      }));
      setNewChecklistItem('');
    }
  };

  const removeChecklistItem = (index) => {
    setFormData(prev => ({
      ...prev,
      checklist: prev.checklist.filter((_, i) => i !== index)
    }));
  };

  const addLabel = () => {
    if (newLabel.name.trim()) {
      setFormData(prev => ({
        ...prev,
        labels: [...prev.labels, { ...newLabel }]
      }));
      setNewLabel({ name: '', color: '#6366f1' });
    }
  };

  const removeLabel = (index) => {
    setFormData(prev => ({
      ...prev,
      labels: prev.labels.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) return;

    setLoading(true);
    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Error submitting task:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Title *</label>
        <input
          type="text"
          name="title"
          className="form-input"
          placeholder="Enter task title"
          value={formData.title}
          onChange={handleChange}
        />
        {errors.title && <span className="form-error">{errors.title}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Description</label>
        <textarea
          name="description"
          className="form-textarea"
          placeholder="Describe the task..."
          value={formData.description}
          onChange={handleChange}
          rows={3}
        />
      </div>

      <div className="d-grid gap-4" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="form-group">
          <label className="form-label">Column</label>
          <select
            name="column"
            className="form-select"
            value={formData.column}
            onChange={handleChange}
          >
            {project.columns?.map((col) => (
              <option key={col.name} value={col.name}>
                {col.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Priority</label>
          <select
            name="priority"
            className="form-select"
            value={formData.priority}
            onChange={handleChange}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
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
        <label className="form-label">Assignees</label>
        <div className="d-flex flex-wrap gap-2">
          {project.members?.map((member) => {
            const user = member.user || member;
            const isSelected = formData.assignees.includes(user._id);
            
            return (
              <button
                key={user._id}
                type="button"
                className={`d-flex align-center gap-2 px-3 py-2 rounded border transition ${isSelected ? 'bg-primary' : ''}`}
                style={{
                  borderColor: isSelected ? 'var(--primary)' : 'var(--gray-200)',
                  backgroundColor: isSelected ? 'var(--primary)' : 'white',
                  color: isSelected ? 'white' : 'var(--gray-700)'
                }}
                onClick={() => toggleAssignee(user._id)}
              >
                <div 
                  className="user-avatar"
                  style={{ 
                    width: 24, 
                    height: 24, 
                    fontSize: '0.625rem',
                    backgroundColor: isSelected ? 'white' : 'var(--primary)',
                    color: isSelected ? 'var(--primary)' : 'white'
                  }}
                >
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} />
                  ) : (
                    user.name?.charAt(0).toUpperCase()
                  )}
                </div>
                <span className="text-sm">{user.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Labels</label>
        <div className="d-flex flex-wrap gap-2 mb-2">
          {formData.labels.map((label, index) => (
            <span
              key={index}
              className="badge d-flex align-center gap-1"
              style={{ backgroundColor: label.color + '20', color: label.color }}
            >
              {label.name}
              <button
                type="button"
                className="btn-ghost p-0"
                onClick={() => removeLabel(index)}
              >
                <FiX size={12} />
              </button>
            </span>
          ))}
        </div>
        <div className="d-flex gap-2">
          <input
            type="text"
            className="form-input flex-1"
            placeholder="Label name"
            value={newLabel.name}
            onChange={(e) => setNewLabel(prev => ({ ...prev, name: e.target.value }))}
          />
          <div className="d-flex gap-1">
            {labelColors.map((color) => (
              <button
                key={color}
                type="button"
                className="rounded-full"
                style={{
                  width: 24,
                  height: 24,
                  backgroundColor: color,
                  border: newLabel.color === color ? '2px solid var(--gray-900)' : 'none',
                  cursor: 'pointer'
                }}
                onClick={() => setNewLabel(prev => ({ ...prev, color }))}
              />
            ))}
          </div>
          <button type="button" className="btn btn-secondary" onClick={addLabel}>
            <FiPlus />
          </button>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Checklist</label>
        <div className="mb-2">
          {formData.checklist.map((item, index) => (
            <div key={index} className="d-flex align-center gap-2 mb-1">
              <input
                type="checkbox"
                checked={item.completed}
                onChange={() => {
                  const updated = [...formData.checklist];
                  updated[index].completed = !updated[index].completed;
                  setFormData(prev => ({ ...prev, checklist: updated }));
                }}
              />
              <span className={`text-sm flex-1 ${item.completed ? 'text-muted' : ''}`} style={{ textDecoration: item.completed ? 'line-through' : 'none' }}>
                {item.text}
              </span>
              <button
                type="button"
                className="btn btn-icon btn-ghost"
                onClick={() => removeChecklistItem(index)}
              >
                <FiX size={14} />
              </button>
            </div>
          ))}
        </div>
        <div className="d-flex gap-2">
          <input
            type="text"
            className="form-input flex-1"
            placeholder="Add checklist item"
            value={newChecklistItem}
            onChange={(e) => setNewChecklistItem(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addChecklistItem())}
          />
          <button type="button" className="btn btn-secondary" onClick={addChecklistItem}>
            <FiPlus />
          </button>
        </div>
      </div>

      <div className="d-flex justify-end gap-3 mt-5">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving...' : task ? 'Update Task' : 'Create Task'}
        </button>
      </div>
    </form>
  );
};

export default TaskForm;
