import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { taskService } from '../services/taskService';
import { ClipboardList, AlertCircle, ArrowLeft } from 'lucide-react';

export default function CreateTaskPage({ user }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [category, setCategory] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title) {
      setError('Task Title is required');
      return;
    }

    try {
      setError('');
      setLoading(true);
      
      const payload = { title, description, priority };
      if (category) payload.category = category;
      if (dueDate) payload.dueDate = dueDate;

      await taskService.createTask(payload);
      alert('Task created successfully!');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content">
      <Header title="Create Workflow Task" user={user} />

      <div style={{ marginBottom: '1.5rem' }}>
        <button 
          onClick={() => navigate('/')}
          className="btn btn-secondary btn-sm"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
        >
          <ArrowLeft size={14} />
          Back to Board
        </button>
      </div>

      <div className="glass-panel animate-fade-in" style={{ padding: '2rem', maxWidth: '720px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem' }}>
          <ClipboardList size={22} color="var(--primary)" />
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff' }}>Task Information</h3>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {error && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              borderRadius: 'var(--radius-md)',
              padding: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: 'var(--status-rejected)',
              fontSize: '0.8rem'
            }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Task Title <span style={{ color: 'var(--status-rejected)' }}>*</span></label>
            <input 
              type="text" 
              placeholder="e.g. Implement Oauth Authentication" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea 
              rows={4}
              placeholder="Provide detailed information regarding the goals of this task..." 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="form-input"
              style={{ resize: 'vertical', minHeight: '100px' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Priority Level</label>
              <select 
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="form-input form-select"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <input 
                type="text" 
                placeholder="e.g. Frontend, API, QA" 
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group" style={{ maxWidth: '340px' }}>
            <label className="form-label">Due Date</label>
            <input 
              type="date" 
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="form-input"
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1.5rem' }}>
            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={loading}
              style={{ minWidth: '120px' }}
            >
              {loading ? 'Creating...' : 'Create Task'}
            </button>
            <button 
              type="button" 
              onClick={() => navigate('/')} 
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
