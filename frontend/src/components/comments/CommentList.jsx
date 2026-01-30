import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { taskService } from '../../services/taskService';
import toast from 'react-hot-toast';

const CommentList = ({ comments, loading, onCommentUpdated, onCommentDeleted }) => {
  const { user } = useAuth();

  const handleDelete = async (commentId) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      try {
        await taskService.deleteComment(commentId);
        if (onCommentDeleted) onCommentDeleted(commentId);
        toast.success('Comment deleted');
      } catch (error) {
        toast.error('Failed to delete comment');
      }
    }
  };

  if (loading) {
    return (
      <div className="comment-list">
        {[1, 2].map((n) => (
          <div key={n} className="comment-item">
            <div 
              className="user-avatar skeleton"
              style={{ width: 36, height: 36, backgroundColor: 'var(--gray-200)' }}
            />
            <div className="comment-content flex-1">
              <div 
                className="skeleton"
                style={{ height: 16, width: '30%', marginBottom: 8, backgroundColor: 'var(--gray-200)', borderRadius: 4 }}
              />
              <div 
                className="skeleton"
                style={{ height: 14, width: '100%', marginBottom: 4, backgroundColor: 'var(--gray-100)', borderRadius: 4 }}
              />
              <div 
                className="skeleton"
                style={{ height: 14, width: '70%', backgroundColor: 'var(--gray-100)', borderRadius: 4 }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (comments.length === 0) {
    return (
      <div className="text-center py-4 text-muted">
        <p>No comments yet. Be the first to comment!</p>
      </div>
    );
  }

  return (
    <div className="comment-list">
      {comments.map((comment) => (
        <div key={comment._id} className="comment-item">
          <div 
            className="user-avatar flex-shrink-0"
            style={{ width: 36, height: 36 }}
          >
            {comment.author?.avatar ? (
              <img src={comment.author.avatar} alt={comment.author.name} />
            ) : (
              comment.author?.name?.charAt(0).toUpperCase()
            )}
          </div>
          
          <div className="comment-content flex-1">
            <div className="comment-header">
              <div className="d-flex align-center gap-2">
                <span className="comment-author">{comment.author?.name}</span>
                <span className="comment-time">
                  {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                </span>
                {comment.isEdited && (
                  <span className="text-xs text-muted">(edited)</span>
                )}
              </div>
              
              {comment.author?._id === user?._id && (
                <div className="d-flex gap-1">
                  <button
                    className="btn btn-icon btn-ghost"
                    style={{ width: 24, height: 24 }}
                    onClick={() => handleDelete(comment._id)}
                  >
                    <FiTrash2 size={12} />
                  </button>
                </div>
              )}
            </div>
            
            <p className="comment-text">{comment.content}</p>
            
            {/* Mentioned users */}
            {comment.mentions && comment.mentions.length > 0 && (
              <div className="d-flex flex-wrap gap-1 mt-2">
                {comment.mentions.map((mentioned) => (
                  <span
                    key={mentioned._id}
                    className="badge badge-primary"
                    style={{ fontSize: '0.6875rem' }}
                  >
                    @{mentioned.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default CommentList;
