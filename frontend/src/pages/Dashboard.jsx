import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/common/Sidebar';
import Header from '../components/common/header';
import StatsCard from '../components/dashboard/StatsCard';
import ActivityFeed from '../components/dashboard/ActivityFeed';
import { useAuth } from '../context/AuthContext';
import { projectService } from '../services/projectService';
import { taskService } from '../services/taskService';
import { FiFolder, FiCheckSquare, FiClock, FiUsers, FiArrowRight, FiCalendar } from 'react-icons/fi';
import { format, isPast, isToday } from 'date-fns';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    overdueTasks: 0
  });
  const [recentProjects, setRecentProjects] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch projects
      const projects = await projectService.getProjects();
      
      // Fetch my tasks
      const tasks = await taskService.getMyTasks();
      
      // Calculate stats
      const totalTasks = tasks.length;
      const completedTasks = tasks.filter(t => t.column === 'Done').length;
      const overdueTasks = tasks.filter(t => 
        t.dueDate && isPast(new Date(t.dueDate)) && t.column !== 'Done'
      ).length;

      setStats({
        totalProjects: projects.length,
        totalTasks,
        completedTasks,
        overdueTasks
      });
      
      setRecentProjects(projects.slice(0, 4));
      setMyTasks(tasks.filter(t => t.column !== 'Done').slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'var(--danger)';
      case 'high': return '#c2410c';
      case 'medium': return 'var(--warning)';
      default: return 'var(--info)';
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Header />
        <div className="page-container">
          {/* Welcome Section */}
          <div className="mb-6">
            <h1 className="page-title mb-1">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
            <p className="text-muted">Here's what's happening with your projects today.</p>
          </div>

          {/* Stats Grid */}
          <div 
            className="d-grid gap-4 mb-6"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}
          >
            <StatsCard
              title="Total Projects"
              value={stats.totalProjects}
              icon={FiFolder}
              color="primary"
            />
            <StatsCard
              title="Total Tasks"
              value={stats.totalTasks}
              icon={FiCheckSquare}
              color="info"
            />
            <StatsCard
              title="Completed Tasks"
              value={stats.completedTasks}
              icon={FiCheckSquare}
              color="success"
            />
            <StatsCard
              title="Overdue Tasks"
              value={stats.overdueTasks}
              icon={FiClock}
              color="danger"
            />
          </div>

          {/* Main Content Grid */}
          <div 
            className="d-grid gap-6"
            style={{ gridTemplateColumns: '2fr 1fr' }}
          >
            {/* Left Column */}
            <div>
              {/* My Tasks */}
              <div className="card mb-6">
                <div className="card-header">
                  <h4 className="card-title">My Tasks</h4>
                  <Link to="/projects" className="text-sm text-primary d-flex align-center gap-1">
                    View all <FiArrowRight size={14} />
                  </Link>
                </div>
                <div className="card-body p-0">
                  {loading ? (
                    <div className="p-4">
                      {[1, 2, 3].map(n => (
                        <div key={n} className="d-flex gap-3 mb-3">
                          <div className="skeleton" style={{ width: 20, height: 20, borderRadius: 4, backgroundColor: 'var(--gray-200)' }} />
                          <div className="flex-1">
                            <div className="skeleton" style={{ height: 16, width: '60%', marginBottom: 8, backgroundColor: 'var(--gray-200)', borderRadius: 4 }} />
                            <div className="skeleton" style={{ height: 12, width: '40%', backgroundColor: 'var(--gray-100)', borderRadius: 4 }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : myTasks.length === 0 ? (
                    <div className="text-center py-6 text-muted">
                      <FiCheckSquare size={32} className="mb-2" />
                      <p>No pending tasks. Great job!</p>
                    </div>
                  ) : (
                    <table className="w-full">
                      <tbody>
                        {myTasks.map((task) => (
                          <tr key={task._id}>
                            <td className="py-3 px-4">
                              <div className="d-flex align-center gap-3">
                                <div
                                  className="rounded"
                                  style={{
                                    width: 4,
                                    height: 36,
                                    backgroundColor: getPriorityColor(task.priority)
                                  }}
                                />
                                <div className="min-w-0">
                                  <Link 
                                    to={`/projects/${task.project?._id || task.project}`}
                                    className="font-medium text-sm d-block truncate"
                                    style={{ color: 'var(--gray-900)' }}
                                  >
                                    {task.title}
                                  </Link>
                                  <span className="text-xs text-muted">
                                    {task.project?.name || 'Project'}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span className="badge badge-gray">{task.column}</span>
                            </td>
                            <td className="py-3 px-4">
                              {task.dueDate && (
                                <span 
                                  className="d-flex align-center gap-1 text-xs"
                                  style={{
                                    color: isPast(new Date(task.dueDate)) ? 'var(--danger)' 
                                      : isToday(new Date(task.dueDate)) ? 'var(--warning)' 
                                      : 'var(--gray-500)'
                                  }}
                                >
                                  <FiCalendar size={12} />
                                  {format(new Date(task.dueDate), 'MMM d')}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              {/* Recent Projects */}
              <div className="card">
                <div className="card-header">
                  <h4 className="card-title">Recent Projects</h4>
                  <Link to="/projects" className="text-sm text-primary d-flex align-center gap-1">
                    View all <FiArrowRight size={14} />
                  </Link>
                </div>
                <div className="card-body">
                  {loading ? (
                    <div className="d-grid gap-3" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                      {[1, 2, 3, 4].map(n => (
                        <div key={n} className="p-3 border rounded-lg">
                          <div className="skeleton" style={{ height: 20, width: '70%', marginBottom: 8, backgroundColor: 'var(--gray-200)', borderRadius: 4 }} />
                          <div className="skeleton" style={{ height: 14, width: '50%', backgroundColor: 'var(--gray-100)', borderRadius: 4 }} />
                        </div>
                      ))}
                    </div>
                  ) : recentProjects.length === 0 ? (
                    <div className="text-center py-6 text-muted">
                      <FiFolder size={32} className="mb-2" />
                      <p>No projects yet. Create your first project!</p>
                      <Link to="/projects" className="btn btn-primary mt-3">
                        Create Project
                      </Link>
                    </div>
                  ) : (
                    <div className="d-grid gap-3" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                      {recentProjects.map((project) => (
                        <Link
                          key={project._id}
                          to={`/projects/${project._id}`}
                          className="p-3 border rounded-lg transition"
                          style={{
                            borderLeft: `4px solid ${project.color || 'var(--primary)'}`,
                            ':hover': { backgroundColor: 'var(--gray-50)' }
                          }}
                        >
                          <h5 className="font-medium text-sm mb-1">{project.name}</h5>
                          <div className="d-flex align-center gap-3 text-xs text-muted">
                            <span className="d-flex align-center gap-1">
                              <FiUsers size={12} />
                              {project.members?.length || 0}
                            </span>
                            <span className="d-flex align-center gap-1">
                              <FiCheckSquare size={12} />
                              {project.taskCounts?.completed || 0}/{project.taskCounts?.total || 0}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div>
              <ActivityFeed loading={loading} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
