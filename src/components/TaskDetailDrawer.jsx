import React, { useState, useEffect } from 'react';
import { 
  X, Calendar, AlertCircle, Bookmark, User, 
  MessageSquare, Paperclip, Send, Download, Plus 
} from 'lucide-react';
import { taskService } from '../services/taskService';
import { fileService } from '../services/fileService';
import { adminService } from '../services/adminService';
import API from '../services/api';

export default function TaskDetailDrawer({ taskId, onClose, user, onTaskUpdated }) {
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [comments, setComments] = useState([]);
  const [fileVersions, setFileVersions] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [selectedAssignee, setSelectedAssignee] = useState('');
  const [assignComment, setAssignComment] = useState('');
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const isAdmin = user?.role === 'Admin' || user?.role === 'Super Admin';
  const isLeadOrAdmin = isAdmin || user?.role === 'Team Lead';

  const fetchTaskDetails = async () => {
    try {
      setLoading(true);
      const data = await taskService.getTaskById(taskId);
      setTask(data);

      // Fetch comments
      const commentData = await API.get(`/tasks/${taskId}/comments`);
      setComments(commentData.data.comments || []);

      // Fetch file versions
      const fileData = await fileService.getFileVersions(taskId);
      setFileVersions(fileData || []);
    } catch (err) {
      console.error('Failed to load task details:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    if (isLeadOrAdmin) {
      try {
        const uList = await adminService.getUsers();
        setUsers(uList || []);
      } catch (err) {
        console.error(err);
      }
    }
  };

  useEffect(() => {
    if (taskId) {
      fetchTaskDetails();
      fetchUsers();
    }
  }, [taskId]);

  const handleStatusChange = async (newStatus) => {
    try {
      setUpdatingStatus(true);
      const updated = await taskService.updateTask(taskId, { status: newStatus });
      setTask(prev => ({ ...prev, status: updated.task.status }));
      if (onTaskUpdated) onTaskUpdated();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handlePriorityChange = async (newPriority) => {
    try {
      const updated = await taskService.updateTask(taskId, { priority: newPriority });
      setTask(prev => ({ ...prev, priority: updated.task.priority }));
      if (onTaskUpdated) onTaskUpdated();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update priority');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const res = await API.post(`/tasks/${taskId}/comments`, { comment: newComment });
      setComments(prev => [...prev, res.data.comment]);
      setNewComment('');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add comment');
    }
  };

  const handleAssignUser = async (e) => {
    e.preventDefault();
    if (!selectedAssignee) return;

    try {
      await taskService.assignTask(taskId, selectedAssignee, assignComment);
      setSelectedAssignee('');
      setAssignComment('');
      fetchTaskDetails(); // Reload assignments list
      if (onTaskUpdated) onTaskUpdated();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to assign user');
    }
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) return;

    try {
      setUploading(true);
      await fileService.uploadFile(taskId, uploadFile);
      setUploadFile(null);
      // Reset file input
      document.getElementById('task-file-input').value = '';
      
      // Reload versions
      const fileData = await fileService.getFileVersions(taskId);
      setFileVersions(fileData || []);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  const handleFileDownload = async (fileId, fileName) => {
    try {
      await fileService.downloadFile(fileId, fileName);
    } catch (err) {
      alert('Failed to download file');
    }
  };

  if (!taskId) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      justifyContent: 'flex-end',
      zIndex: 1000,
      animation: 'fadeIn 0.2s ease-out'
    }}>
      <div 
        className="glass-panel animate-fade-in" 
        style={{
          width: 'min(640px, 100%)',
          height: '100%',
          borderRadius: 0,
          borderLeft: '1px solid var(--glass-border)',
          borderTop: 'none',
          borderBottom: 'none',
          borderRight: 'none',
          padding: '2rem',
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
          boxShadow: '-10px 0 30px rgba(0, 0, 0, 0.5)'
        }}
      >
        {/* Drawer Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff' }}>Task Details</h3>
          <button 
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              padding: '0.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <X size={20} />
          </button>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            Loading details...
          </div>
        ) : !task ? (
          <div style={{ padding: '2rem', color: 'var(--status-rejected)' }}>Task not found</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', flex: 1 }}>
            
            {/* Task Meta Section */}
            <div>
              <h4 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fff', marginBottom: '0.5rem' }}>
                {task.title}
              </h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                {task.description || 'No description provided.'}
              </p>
            </div>

            {/* Quick Status / Priority Dropdowns */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">Status</label>
                <select 
                  className="form-input form-select"
                  value={task.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  disabled={updatingStatus}
                >
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="In Progress">In Progress</option>
                  <option value="QA Review">QA Review</option>
                  <option value="Completed">Completed</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label className="form-label">Priority</label>
                <select 
                  className="form-input form-select"
                  value={task.priority}
                  onChange={(e) => handlePriorityChange(e.target.value)}
                  disabled={!isLeadOrAdmin}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>

            {/* Task Info Row */}
            <div className="glass-card" style={{ padding: '1rem', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', fontSize: '0.8rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block' }}>Category</span>
                <span style={{ fontWeight: 600, color: '#fff' }}>{task.category || 'N/A'}</span>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block' }}>Due Date</span>
                <span style={{ fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Calendar size={12} />
                  {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No limit'}
                </span>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block' }}>Created By</span>
                <span style={{ fontWeight: 600, color: '#fff' }}>
                  {task.creator ? `${task.creator.firstName} ${task.creator.lastName}` : 'System'}
                </span>
              </div>
            </div>

            {/* Assignments list */}
            <div>
              <h5 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <User size={16} color="var(--primary)" />
                Assigned Team Members ({task.assignments?.length || 0})
              </h5>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {task.assignments?.length === 0 ? (
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Unassigned task</p>
                ) : (
                  task.assignments?.map((as) => (
                    <div key={as.id} className="glass-card" style={{ padding: '0.5rem 0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                      <div>
                        <span style={{ fontWeight: 600, color: '#fff' }}>{as.assignedToId?.firstName} {as.assignedToId?.lastName}</span>
                        {as.comment && <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>Note: {as.comment}</p>}
                      </div>
                      <span className="badge badge-inprogress" style={{ fontSize: '0.65rem' }}>Assigned</span>
                    </div>
                  ))
                )}
              </div>

              {/* Assign user sub-form (Admin/Lead only) */}
              {isLeadOrAdmin && (
                <form onSubmit={handleAssignUser} style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <select 
                      className="form-input form-select"
                      style={{ fontSize: '0.8rem', padding: '0.5rem' }}
                      value={selectedAssignee}
                      onChange={(e) => setSelectedAssignee(e.target.value)}
                    >
                      <option value="">Select teammate to assign...</option>
                      {users
                        .filter(u => !task.assignments?.some(as => as.assignedToId?.id === u.id))
                        .map(u => (
                          <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.role})</option>
                        ))
                      }
                    </select>
                    <button type="submit" className="btn btn-primary btn-sm" disabled={!selectedAssignee}>
                      Assign
                    </button>
                  </div>
                  {selectedAssignee && (
                    <input 
                      type="text" 
                      placeholder="Add brief assignment note (optional)..."
                      className="form-input"
                      style={{ fontSize: '0.8rem', padding: '0.5rem' }}
                      value={assignComment}
                      onChange={(e) => setAssignComment(e.target.value)}
                    />
                  )}
                </form>
              )}
            </div>

            {/* File Attachments & Versioning */}
            <div>
              <h5 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Paperclip size={16} color="var(--primary)" />
                Task Files / Documentation
              </h5>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.75rem' }}>
                {fileVersions.length === 0 ? (
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No files attached yet</p>
                ) : (
                  fileVersions.map((file) => (
                    <div 
                      key={file.id} 
                      className="glass-card" 
                      style={{ 
                        padding: '0.5rem 0.75rem', 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center', 
                        fontSize: '0.8rem' 
                      }}
                    >
                      <div style={{ overflow: 'hidden' }}>
                        <span style={{ fontWeight: 600, color: '#fff', display: 'block', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                          {file.fileName}
                        </span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          v{file.version} · {(file.fileSize / 1024).toFixed(1)} KB · {new Date(file.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <button 
                        onClick={() => handleFileDownload(file.id, file.fileName)}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.25rem 0.5rem' }}
                        title="Download version"
                      >
                        <Download size={14} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Upload file sub-form */}
              <form onSubmit={handleFileUpload} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input 
                  type="file" 
                  id="task-file-input"
                  onChange={(e) => setUploadFile(e.target.files[0])}
                  style={{ display: 'none' }}
                />
                <label 
                  htmlFor="task-file-input"
                  className="btn btn-secondary btn-sm"
                  style={{ flex: 1, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}
                >
                  <Plus size={14} />
                  {uploadFile ? uploadFile.name : 'Select File'}
                </label>
                <button 
                  type="submit" 
                  className="btn btn-primary btn-sm"
                  disabled={!uploadFile || uploading}
                >
                  {uploading ? 'Uploading...' : 'Upload'}
                </button>
              </form>
            </div>

            {/* Comments Log */}
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: '220px' }}>
              <h5 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MessageSquare size={16} color="var(--primary)" />
                Activity / Comments Log ({comments.length})
              </h5>

              <div style={{ 
                flex: 1, 
                maxHeight: '200px', 
                overflowY: 'auto', 
                background: 'rgba(17, 24, 39, 0.3)', 
                border: '1px solid var(--glass-border)',
                borderRadius: 'var(--radius-md)',
                padding: '0.75rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                marginBottom: '0.5rem'
              }}>
                {comments.length === 0 ? (
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>No logs or comments yet</p>
                ) : (
                  comments.map((c) => (
                    <div key={c.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.125rem', fontSize: '0.75rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 700, color: 'var(--primary)' }}>
                          {c.userId?.firstName} {c.userId?.lastName}
                        </span>
                        <span style={{ color: 'var(--text-muted)' }}>
                          {new Date(c.createdAt).toLocaleDateString()} {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p style={{ color: 'var(--text-primary)', background: 'rgba(31, 41, 55, 0.4)', padding: '0.5rem', borderRadius: 'var(--radius-sm)' }}>
                        {c.comment}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {/* Add comment sub-form */}
              <form onSubmit={handleAddComment} style={{ display: 'flex', gap: '0.5rem' }}>
                <input 
                  type="text" 
                  placeholder="Post comment or status update note..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="form-input"
                  style={{ height: '36px', fontSize: '0.8rem' }}
                />
                <button type="submit" className="btn btn-primary" style={{ width: '36px', height: '36px', padding: 0 }}>
                  <Send size={14} />
                </button>
              </form>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
