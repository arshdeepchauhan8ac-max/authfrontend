import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import TaskDetailDrawer from '../components/TaskDetailDrawer';
import { taskService } from '../services/taskService';
import { Calendar, AlertCircle, Eye, Users } from 'lucide-react';

const COLUMNS = [
  { id: 'Pending', name: 'Pending Approval' },
  { id: 'Approved', name: 'Approved' },
  { id: 'In Progress', name: 'In Progress' },
  { id: 'QA Review', name: 'QA Review' },
  { id: 'Completed', name: 'Completed' },
  { id: 'Rejected', name: 'Rejected / Rework' }
];

export default function DashboardPage({ user }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('all'); // 'all' (Admin/Lead only) or 'my'
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  const isLeadOrAdmin = user?.role === 'Admin' || user?.role === 'Super Admin' || user?.role === 'Team Lead';

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const filters = {};
      if (priorityFilter) filters.priority = priorityFilter;
      if (categoryFilter) filters.category = categoryFilter;

      let fetchedTasks = [];
      // Employees can only fetch their tasks
      if (!isLeadOrAdmin || viewMode === 'my') {
        fetchedTasks = await taskService.getMyTasks(filters);
      } else {
        fetchedTasks = await taskService.getAllTasks(filters);
      }
      setTasks(fetchedTasks || []);
    } catch (err) {
      console.error('Failed to load tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [viewMode, priorityFilter, categoryFilter, user]);

  // Client-side search filtering on title
  const filteredTasks = tasks.filter(task => 
    task.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getPriorityBadgeClass = (priority) => {
    switch (priority) {
      case 'Low': return 'badge-low';
      case 'Medium': return 'badge-medium';
      case 'High': return 'badge-high';
      case 'Critical': return 'badge-critical';
      default: return 'badge-medium';
    }
  };

  return (
    <div className="main-content">
      <Header 
        title="Tasks Workspace" 
        user={user} 
        searchTerm={searchTerm} 
        onSearchChange={setSearchTerm} 
      />

      {/* Workspace Filters Toolbar */}
      <div className="glass-panel" style={{
        padding: '1.25rem',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {isLeadOrAdmin && (
            <div style={{ display: 'flex', background: 'var(--bg-secondary)', padding: '0.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--glass-border)' }}>
              <button 
                onClick={() => setViewMode('all')}
                style={{
                  padding: '0.4rem 0.8rem',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  background: viewMode === 'all' ? 'var(--primary)' : 'transparent',
                  color: viewMode === 'all' ? '#fff' : 'var(--text-secondary)',
                  transition: 'var(--transition-fast)'
                }}
              >
                All Company Tasks
              </button>
              <button 
                onClick={() => setViewMode('my')}
                style={{
                  padding: '0.4rem 0.8rem',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  background: viewMode === 'my' ? 'var(--primary)' : 'transparent',
                  color: viewMode === 'my' ? '#fff' : 'var(--text-secondary)',
                  transition: 'var(--transition-fast)'
                }}
              >
                Assigned to Me
              </button>
            </div>
          )}

          <div>
            <select 
              value={priorityFilter} 
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="form-input form-select"
              style={{ padding: '0.4rem 2rem 0.4rem 0.8rem', fontSize: '0.8rem', height: 'auto', background: 'var(--bg-secondary)', width: '150px' }}
            >
              <option value="">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>

          <div>
            <input 
              type="text" 
              placeholder="Filter by Category..." 
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="form-input"
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', height: 'auto', background: 'var(--bg-secondary)', width: '160px' }}
            />
          </div>
        </div>

        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          Showing <strong>{filteredTasks.length}</strong> tasks
        </span>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem', color: 'var(--text-secondary)' }}>
          Syncing workspace tasks...
        </div>
      ) : (
        /* Kanban Board View */
        <div className="kanban-board">
          {COLUMNS.map((col) => {
            const colTasks = filteredTasks.filter(t => t.status === col.id);
            return (
              <div key={col.id} className="kanban-column animate-fade-in">
                <div className="kanban-column-header">
                  <span>{col.name}</span>
                  <span className="kanban-column-count">{colTasks.length}</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1, overflowY: 'auto' }}>
                  {colTasks.length === 0 ? (
                    <div style={{
                      padding: '2rem 1rem',
                      textAlign: 'center',
                      fontSize: '0.75rem',
                      color: 'var(--text-muted)',
                      border: '1px dashed var(--glass-border)',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      No tasks
                    </div>
                  ) : (
                    colTasks.map((task) => (
                      <div 
                        key={task.id} 
                        className="glass-card animate-fade-in" 
                        onClick={() => setSelectedTaskId(task.id)}
                        style={{ padding: '1rem', cursor: 'pointer' }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                          <span className={`badge ${getPriorityBadgeClass(task.priority)}`}>
                            {task.priority}
                          </span>
                          {task.category && (
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', background: 'var(--bg-tertiary)', padding: '0.1rem 0.4rem', borderRadius: 'var(--radius-sm)' }}>
                              {task.category}
                            </span>
                          )}
                        </div>

                        <h5 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#fff', marginBottom: '0.25rem' }}>
                          {task.title}
                        </h5>

                        <p style={{ 
                          fontSize: '0.75rem', 
                          color: 'var(--text-secondary)', 
                          marginBottom: '1rem',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}>
                          {task.description || 'No description provided.'}
                        </p>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: 'var(--text-secondary)', borderTop: '1px solid var(--glass-border)', paddingTop: '0.5rem' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Calendar size={12} />
                            {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No limit'}
                          </span>
                          
                          {task.assignments && task.assignments.length > 0 && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--primary)' }}>
                              <Users size={12} />
                              {task.assignments.length} assigned
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Task Details Right Drawer */}
      {selectedTaskId && (
        <TaskDetailDrawer 
          taskId={selectedTaskId} 
          onClose={() => setSelectedTaskId(null)} 
          user={user}
          onTaskUpdated={fetchTasks}
        />
      )}
    </div>
  );
}
