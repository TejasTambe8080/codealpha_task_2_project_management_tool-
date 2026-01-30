import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { FiSend } from 'react-icons/fi';

const CommentForm = ({ onSubmit }) => {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!content.trim()) return;

    setLoading(true);
    try {
      await onSubmit(content.trim());
      setContent('');
    } catch (error) {
      console.error('Error submitting comment:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form className="comment-form" onSubmit={handleSubmit}>
      <div 
        className="user-avatar flex-shrink-0"
        style={{ width: 36, height: 36 }}
      >
        {user?.avatar ? (
          <img src={user.avatar} alt={user.name} />
        ) : (
          user?.name?.charAt(0).toUpperCase()
        )}
      </div>
      
      <div className="flex-1 relative">
        <textarea
          className="form-textarea"
          placeholder="Write a comment... (Press Enter to send)"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={2}
          style={{ resize: 'none', paddingRight: 50 }}
        />
        <button
          type="submit"
          className="btn btn-primary btn-icon absolute"
          style={{ right: 8, bottom: 8, width: 32, height: 32 }}
          disabled={!content.trim() || loading}
        >
          <FiSend size={14} />
        </button>
      </div>
    </form>
  );
};

export default CommentForm;
