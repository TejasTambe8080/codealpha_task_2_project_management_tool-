import React, { useState, useEffect, useCallback } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { useSocket } from '../../context/SocketContext';
import TaskColumn from '../tasks/TaskColumn';
import TaskCard from '../tasks/TaskCard';
import TaskDetail from '../tasks/TaskDetail';
import TaskForm from '../tasks/TaskForm';
import Modal from '../common/Modal';
import { taskService } from '../../services/taskService';
import toast from 'react-hot-toast';

const ProjectBoard = ({ project }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [defaultColumn, setDefaultColumn] = useState('To Do');
  
  const { socket, joinProject, leaveProject } = useSocket();

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const data = await taskService.getTasksByProject(project._id);
      setTasks(data);
    } catch (error) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [project._id]);

  useEffect(() => {
    fetchTasks();
    joinProject(project._id);

    return () => {
      leaveProject(project._id);
    };
  }, [project._id, fetchTasks, joinProject, leaveProject]);

  useEffect(() => {
    if (socket) {
      const handleTaskCreated = (task) => {
        setTasks(prev => [...prev, task]);
      };

      const handleTaskUpdated = (task) => {
        setTasks(prev => prev.map(t => t._id === task._id ? task : t));
        if (selectedTask?._id === task._id) {
          setSelectedTask(task);
        }
      };

      const handleTaskMoved = ({ task }) => {
        setTasks(prev => prev.map(t => t._id === task._id ? task : t));
      };

      const handleTaskDeleted = ({ taskId }) => {
        setTasks(prev => prev.filter(t => t._id !== taskId));
        if (selectedTask?._id === taskId) {
          setSelectedTask(null);
        }
      };

      socket.on('task:created', handleTaskCreated);
      socket.on('task:updated', handleTaskUpdated);
      socket.on('task:moved', handleTaskMoved);
      socket.on('task:deleted', handleTaskDeleted);

      return () => {
        socket.off('task:created', handleTaskCreated);
        socket.off('task:updated', handleTaskUpdated);
        socket.off('task:moved', handleTaskMoved);
        socket.off('task:deleted', handleTaskDeleted);
      };
    }
  }, [socket, selectedTask]);

  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const task = tasks.find(t => t._id === draggableId);
    if (!task) return;

    // Optimistic update
    const updatedTasks = tasks.map(t => {
      if (t._id === draggableId) {
        return { ...t, column: destination.droppableId, order: destination.index };
      }
      return t;
    });
    setTasks(updatedTasks);

    try {
      await taskService.moveTask(draggableId, destination.droppableId, destination.index);
    } catch (error) {
      toast.error('Failed to move task');
      fetchTasks(); // Revert on error
    }
  };

  const handleCreateTask = async (taskData) => {
    try {
      await taskService.createTask({
        ...taskData,
        project: project._id,
        column: defaultColumn
      });
      setShowTaskForm(false);
      toast.success('Task created successfully');
    } catch (error) {
      throw error;
    }
  };

  const handleUpdateTask = async (taskData) => {
    try {
      await taskService.updateTask(editingTask._id, taskData);
      setEditingTask(null);
      toast.success('Task updated successfully');
    } catch (error) {
      throw error;
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await taskService.deleteTask(taskId);
        setSelectedTask(null);
        toast.success('Task deleted successfully');
      } catch (error) {
        toast.error('Failed to delete task');
      }
    }
  };

  const getTasksByColumn = (columnName) => {
    return tasks
      .filter(task => task.column === columnName)
      .sort((a, b) => a.order - b.order);
  };

  const handleAddTaskToColumn = (columnName) => {
    setDefaultColumn(columnName);
    setShowTaskForm(true);
  };

  return (
    <div className="project-board">
      <DragDropContext onDragEnd={handleDragEnd}>
        <div 
          className="d-flex gap-4 overflow-x-auto pb-4"
          style={{ minHeight: 'calc(100vh - 200px)' }}
        >
          {project.columns?.map((column) => (
            <Droppable key={column.name} droppableId={column.name}>
              {(provided, snapshot) => (
                <TaskColumn
                  column={column}
                  tasks={getTasksByColumn(column.name)}
                  provided={provided}
                  isDraggingOver={snapshot.isDraggingOver}
                  onAddTask={() => handleAddTaskToColumn(column.name)}
                >
                  {getTasksByColumn(column.name).map((task, index) => (
                    <Draggable key={task._id} draggableId={task._id} index={index}>
                      {(provided, snapshot) => (
                        <TaskCard
                          task={task}
                          provided={provided}
                          isDragging={snapshot.isDragging}
                          onClick={() => setSelectedTask(task)}
                        />
                      )}
                    </Draggable>
                  ))}
                </TaskColumn>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>

      {/* Task Detail Modal */}
      <Modal
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        title={selectedTask?.title}
        size="lg"
      >
        {selectedTask && (
          <TaskDetail
            task={selectedTask}
            project={project}
            onUpdate={(updated) => setSelectedTask(updated)}
            onEdit={() => {
              setEditingTask(selectedTask);
              setSelectedTask(null);
            }}
            onDelete={() => handleDeleteTask(selectedTask._id)}
          />
        )}
      </Modal>

      {/* Create Task Modal */}
      <Modal
        isOpen={showTaskForm}
        onClose={() => setShowTaskForm(false)}
        title="Create Task"
      >
        <TaskForm
          project={project}
          defaultColumn={defaultColumn}
          onSubmit={handleCreateTask}
          onCancel={() => setShowTaskForm(false)}
        />
      </Modal>

      {/* Edit Task Modal */}
      <Modal
        isOpen={!!editingTask}
        onClose={() => setEditingTask(null)}
        title="Edit Task"
      >
        {editingTask && (
          <TaskForm
            task={editingTask}
            project={project}
            onSubmit={handleUpdateTask}
            onCancel={() => setEditingTask(null)}
          />
        )}
      </Modal>
    </div>
  );
};

export default ProjectBoard;
