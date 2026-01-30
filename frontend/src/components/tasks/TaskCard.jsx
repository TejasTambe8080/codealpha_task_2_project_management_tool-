import React from 'react';
import { FiMessageSquare, FiCalendar, FiPaperclip } from 'react-icons/fi';
import { format, isPast, isToday } from 'date-fns';

const TaskCard = ({ task, provided, isDragging, onClick }) => {
  const priorityColors = {
    low: { bg: '#dbeafe', color: '#1d4ed8' },
    medium: { bg: '#fef3c7', color: '#b45309' },
    high: { bg: '#fed7aa', color: '#c2410c' },
    urgent: { bg: '#fecaca', color: '#b91c1c' }
  };

  const priority = priorityColors[task.priority] || priorityColors.medium;

  const isOverdue = task.dueDate && isPast(new Date(task.dueDate)) && task.column !== 'Done';
  const isDueToday = task.dueDate && isToday(new Date(task.dueDate));

  return (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      {...provided.dragHandleProps}
      className="card mb-2 cursor-grab"
      onClick={onClick}
      style={{
        ...provided.draggableProps.style,
        boxShadow: isDragging ? 'var(--shadow-lg)' : 'var(--shadow-sm)',
        opacity: isDragging ? 0.9 : 1,
        transform: isDragging ? 'rotate(3deg)' : 'none'
      }}
    >
      <div className="p-3">
        {/* Labels */}
        {task.labels && task.labels.length > 0 && (
          <div className="d-flex flex-wrap gap-1 mb-2">
            {task.labels.map((label, index) => (
              <span
                key={index}
                className="badge"
                style={{ 
                  backgroundColor: label.color + '20', 
                  color: label.color,
                  fontSize: '0.6875rem'
                }}
              >
                {label.name}
              </span>
            ))}
          </div>
        )}

        {/* Title */}
        <h5 
          className="mb-2" 
          style={{ 
            fontSize: '0.875rem', 
            fontWeight: 500,
            lineHeight: 1.4
          }}
        >
          {task.title}
        </h5>

        {/* Meta info */}
        <div className="d-flex justify-between align-center">
          <div className="d-flex align-center gap-2">
            {/* Priority */}
            <span
              className="text-xs font-medium px-2 py-1 rounded"
              style={{ 
                backgroundColor: priority.bg, 
                color: priority.color,
                fontSize: '0.6875rem'
              }}
            >
              {task.priority}
            </span>

            {/* Due date */}
            {task.dueDate && (
              <span 
                className="d-flex align-center gap-1 text-xs"
                style={{ 
                  color: isOverdue ? 'var(--danger)' : isDueToday ? 'var(--warning)' : 'var(--gray-500)'
                }}
              >
                <FiCalendar size={12} />
                {format(new Date(task.dueDate), 'MMM d')}
              </span>
            )}
          </div>

          <div className="d-flex align-center gap-2">
            {/* Comments indicator */}
            {task.commentCount > 0 && (
              <span className="d-flex align-center gap-1 text-xs text-muted">
                <FiMessageSquare size={12} />
                {task.commentCount}
              </span>
            )}

            {/* Attachments indicator */}
            {task.attachments?.length > 0 && (
              <span className="d-flex align-center gap-1 text-xs text-muted">
                <FiPaperclip size={12} />
                {task.attachments.length}
              </span>
            )}
          </div>
        </div>

        {/* Assignees */}
        {task.assignees && task.assignees.length > 0 && (
          <div className="d-flex justify-end mt-2 pt-2 border-t">
            <div className="avatar-group">
              {task.assignees.slice(0, 3).map((assignee) => (
                <div
                  key={assignee._id}
                  className="user-avatar"
                  style={{ width: 24, height: 24, fontSize: '0.625rem' }}
                  title={assignee.name}
                >
                  {assignee.avatar ? (
                    <img src={assignee.avatar} alt={assignee.name} />
                  ) : (
                    assignee.name?.charAt(0).toUpperCase()
                  )}
                </div>
              ))}
              {task.assignees.length > 3 && (
                <div
                  className="user-avatar avatar-more"
                  style={{ width: 24, height: 24, fontSize: '0.5rem' }}
                >
                  +{task.assignees.length - 3}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Checklist progress */}
        {task.checklist && task.checklist.length > 0 && (
          <div className="mt-2 pt-2 border-t">
            <div className="d-flex align-center gap-2">
              <div 
                className="flex-1 rounded-full overflow-hidden"
                style={{ height: 4, backgroundColor: 'var(--gray-200)' }}
              >
                <div
                  className="rounded-full"
                  style={{
                    width: `${(task.checklist.filter(c => c.completed).length / task.checklist.length) * 100}%`,
                    height: '100%',
                    backgroundColor: 'var(--success)'
                  }}
                />
              </div>
              <span className="text-xs text-muted">
                {task.checklist.filter(c => c.completed).length}/{task.checklist.length}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskCard;
