import React from 'react';
import { FiPlus } from 'react-icons/fi';

const TaskColumn = ({ 
  column, 
  tasks, 
  provided, 
  isDraggingOver, 
  onAddTask, 
  children 
}) => {
  return (
    <div
      className="task-column"
      style={{
        minWidth: 300,
        maxWidth: 300,
        backgroundColor: isDraggingOver ? 'var(--gray-100)' : 'var(--gray-50)',
        borderRadius: 'var(--border-radius-lg)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'background-color 0.2s ease'
      }}
    >
      <div 
        className="d-flex justify-between align-center p-3"
        style={{ borderBottom: `3px solid ${column.color}` }}
      >
        <div className="d-flex align-center gap-2">
          <h4 style={{ fontSize: '0.9375rem', fontWeight: 600 }}>{column.name}</h4>
          <span 
            className="badge badge-gray"
            style={{ fontSize: '0.75rem' }}
          >
            {tasks.length}
          </span>
        </div>
        <button 
          className="btn btn-icon btn-ghost"
          onClick={onAddTask}
          style={{ width: 28, height: 28 }}
        >
          <FiPlus size={16} />
        </button>
      </div>

      <div
        ref={provided.innerRef}
        {...provided.droppableProps}
        className="p-2 flex-1 overflow-y-auto"
        style={{ minHeight: 200 }}
      >
        {children}
        {provided.placeholder}
      </div>
    </div>
  );
};

export default TaskColumn;
