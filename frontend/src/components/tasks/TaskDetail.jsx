import React, { useState, useEffect, useCallback } from 'react';
import { useSocket } from '../../context/SocketContext';
import { taskService } from '../../services/taskService';
import CommentList from '../comments/CommentList';
import CommentForm from '../comments/CommentForm';
import { FiEdit2, FiTrash2, FiCalendar, FiUser, FiFlag, FiCheck } from 'react-icons/fi';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const TaskDetail = ({ task, project, onUpdate, onEdit, onDelete }) => {
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [checklist, setChecklist] = useState(task.checklist || []);
  
  const { socket, joinTask, leaveTask } = useSocket();

  const fetchComments = useCallback(async () => {
    try {
      setLoadingComments(true);
      const data = await taskService.getComments(task._id);
      setComments(data);
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setLoadingComments(false);
    }
  }, [task._id]);

  useEffect(() => {
    fetchComments();
    joinTask(task._id);

    return () => {
      leaveTask(task._id);
    };
  }, [task._id, fetchComments, joinTask, leaveTask]);

  useEffect(() => {
    if (socket) {
      const handleCommentCreated = (comment) => {
        setComments(prev => [...prev, comment]);
      };

      const handleCommentUpdated = (comment) => {
        setComments(prev => prev.map(c => c._id === comment._id ? comment : c));
      };

      const handleCommentDeleted = ({ commentId }) => {
        setComments(prev => prev.filter(c => c._id !== commentId));
      };

      socket.on('comment:created', handleCommentCreated);
      socket.on('comment:updated', handleCommentUpdated);
      socket.on('comment:deleted', handleCommentDeleted);

      return () => {
        socket.off('comment:created', handleCommentCreated);
        socket.off('comment:updated', handleCommentUpdated);
        socket.off('comment:deleted', handleCommentDeleted);
      };
    }
  }, [socket]);

  const handleAddComment = async (content) => {
    try {
      const comment = await taskService.addComment({
        content,
        task: task._id
      });
      // Comment will be added via socket event
      toast.success('Comment added');
    } catch (error) {
      toast.error('Failed to add comment');
    }
  };

  const handleToggleChecklistItem = async (index) => {
    const updatedChecklist = [...checklist];
    updatedChecklist[index].completed = !updatedChecklist[index].completed;
    setChecklist(updatedChecklist);

    try {
      await taskService.updateTask(task._id, { checklist: updatedChecklist });
      onUpdate({ ...task, checklist: updatedChecklist });
    } catch (error) {
      // Revert on error
      updatedChecklist[index].completed = !updatedChecklist[index].completed;
      setChecklist(updatedChecklist);
      toast.error('Failed to update checklist');
    }
  };

  const priorityConfig = {
    low: { color: '#1d4ed8', bg: '#dbeafe', label: 'Low' },
    medium: { color: '#b45309', bg: '#fef3c7', label: 'Medium' },
    high: { color: '#c2410c', bg: '#fed7aa', label: 'High' },
    urgent: { color: '#b91c1c', bg: '#fecaca', label: 'Urgent' }
  };

  const priority = priorityConfig[task.priority] || priorityConfig.medium;

  return (
    <div className="task-detail">
      <div className="task-main">
        {/* Actions */}
        <div className="d-flex justify-end gap-2 mb-4">
          <button className="btn btn-secondary btn-sm" onClick={onEdit}>
            <FiEdit2 size={14} />
            Edit
          </button>
          <button className="btn btn-danger btn-sm" onClick={onDelete}>
            <FiTrash2 size={14} />
            Delete
          </button>
        </div>

        {/* Labels */}
        {task.labels && task.labels.length > 0 && (
          <div className="d-flex flex-wrap gap-2 mb-4">
            {task.labels.map((label, index) => (
              <span
                key={index}
                className="badge"
                style={{ backgroundColor: label.color + '20', color: label.color }}
              >
                {label.name}
              </span>
            ))}
          </div>
        )}

        {/* Description */}
        <div className="task-section">
          <h5 className="task-section-title">Description</h5>
          {task.description ? (
            <p className="task-description">{task.description}</p>
          ) : (
            <p className="text-muted text-sm">No description provided.</p>
          )}
        </div>

        {/* Checklist */}
        {checklist.length > 0 && (
          <div className="task-section">
            <h5 className="task-section-title">
              Checklist ({checklist.filter(c => c.completed).length}/{checklist.length})
            </h5>
            <div className="mb-2">
              <div 
                className="rounded-full overflow-hidden"
                style={{ height: 6, backgroundColor: 'var(--gray-200)' }}
              >
                <div
                  className="rounded-full transition"
                  style={{
                    width: `${(checklist.filter(c => c.completed).length / checklist.length) * 100}%`,
                    height: '100%',
                    backgroundColor: 'var(--success)'
                  }}
                />
              </div>
            </div>
            <div className="checklist">
              {checklist.map((item, index) => (
                <div key={index} className="checklist-item">
                  <button
                    className={`checklist-checkbox ${item.completed ? 'checked' : ''}`}
                    onClick={() => handleToggleChecklistItem(index)}
                  >
                    {item.completed && <FiCheck size={12} />}
                  </button>
                  <span className={`checklist-text ${item.completed ? 'completed' : ''}`}>
                    {item.text}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Comments */}
        <div className="comments-section">
          <h5 className="task-section-title">Comments ({comments.length})</h5>
          <CommentList comments={comments} loading={loadingComments} />
          <CommentForm onSubmit={handleAddComment} />
        </div>
      </div>

      <div className="task-sidebar">
        {/* Status */}
        <div className="task-meta-item">
          <span className="task-meta-label">Status</span>
          <span className="task-meta-value">
            <span className="badge badge-primary">{task.column}</span>
          </span>
        </div>

        {/* Priority */}
        <div className="task-meta-item">
          <span className="task-meta-label">Priority</span>
          <span className="task-meta-value">
            <span 
              className="badge"
              style={{ backgroundColor: priority.bg, color: priority.color }}
            >
              <FiFlag size={12} className="mr-1" />
              {priority.label}
            </span>
          </span>
        </div>

        {/* Due Date */}
        <div className="task-meta-item">
          <span className="task-meta-label">Due Date</span>
          <span className="task-meta-value d-flex align-center gap-1">
            <FiCalendar size={14} className="text-muted" />
            {task.dueDate 
              ? format(new Date(task.dueDate), 'MMM d, yyyy')
              : 'Not set'
            }
          </span>
        </div>

        {/* Assignees */}
        <div className="task-meta-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
          <span className="task-meta-label mb-2">Assignees</span>
          <div className="d-flex flex-column gap-2 w-full">
            {task.assignees && task.assignees.length > 0 ? (
              task.assignees.map((assignee) => (
                <div key={assignee._id} className="d-flex align-center gap-2">
                  <div 
                    className="user-avatar"
                    style={{ width: 28, height: 28, fontSize: '0.75rem' }}
                  >
                    {assignee.avatar ? (
                      <img src={assignee.avatar} alt={assignee.name} />
                    ) : (
                      assignee.name?.charAt(0).toUpperCase()
                    )}
                  </div>
                  <span className="text-sm">{assignee.name}</span>
                </div>
              ))
            ) : (
              <span className="text-muted text-sm">No assignees</span>
            )}
          </div>
        </div>

        {/* Created by */}
        {task.createdBy && (
          <div className="task-meta-item">
            <span className="task-meta-label">Created by</span>
            <span className="task-meta-value d-flex align-center gap-2">
              <div 
                className="user-avatar"
                style={{ width: 24, height: 24, fontSize: '0.625rem' }}
              >
                {task.createdBy.avatar ? (
                  <img src={task.createdBy.avatar} alt={task.createdBy.name} />
                ) : (
                  task.createdBy.name?.charAt(0).toUpperCase()
                )}
              </div>
              <span className="text-sm">{task.createdBy.name}</span>
            </span>
          </div>
        )}

        {/* Created at */}
        <div className="task-meta-item">
          <span className="task-meta-label">Created</span>
          <span className="task-meta-value text-sm">
            {format(new Date(task.createdAt), 'MMM d, yyyy')}
          </span>
        </div>
      </div>
    </div>
  );
};

export default TaskDetail;
