import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import { adminService } from '../services/adminService';
import { ShieldCheck, Info, Globe, Cpu } from 'lucide-react';

export default function AuditLogsPage({ user }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedLogId, setExpandedLogId] = useState(null);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const logData = await adminService.getActivityLogs();
      setLogs(logData || []);
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const getActionColor = (action) => {
    switch (action) {
      case 'CREATE': return 'var(--status-approved)';
      case 'UPDATE': return 'var(--status-inprogress)';
      case 'ASSIGN_TASK': return 'var(--status-qareview)';
      case 'COMMENT_ADD': return 'var(--status-pending)';
      default: return 'var(--text-secondary)';
    }
  };

  return (
    <div className="main-content">
      <Header title="System Audit Logs" user={user} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={20} color="var(--primary)" />
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            This portal displays the last 100 system audit trails representing data operations. Only administrators can access this log.
          </span>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
            Loading audit records...
          </div>
        ) : logs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            No activity logs found in the database.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {logs.map((log) => {
              const isExpanded = expandedLogId === log._id;
              return (
                <div 
                  key={log._id} 
                  className="glass-card animate-fade-in" 
                  style={{ 
                    padding: '1.25rem',
                    borderColor: isExpanded ? 'rgba(139, 92, 246, 0.4)' : 'var(--glass-border)',
                    background: isExpanded ? 'rgba(17, 24, 39, 0.6)' : 'rgba(31, 41, 55, 0.4)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                      <span 
                        style={{ 
                          fontSize: '0.7rem', 
                          fontWeight: 800, 
                          color: getActionColor(log.action),
                          border: `1px solid ${getActionColor(log.action)}`,
                          padding: '0.2rem 0.6rem',
                          borderRadius: 'var(--radius-sm)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em'
                        }}
                      >
                        {log.action}
                      </span>
                      
                      <div>
                        <span style={{ fontWeight: 700, color: '#fff', fontSize: '0.9rem' }}>
                          {log.userId?.firstName} {log.userId?.lastName}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>
                          ({log.userId?.role}) · {log.userId?.email}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      <div>
                        Entity: <strong style={{ color: '#fff' }}>{log.entityType}</strong> ({log.entityId})
                      </div>
                      <div>
                        {new Date(log.timestamp).toLocaleString()}
                      </div>
                      <button 
                        onClick={() => setExpandedLogId(isExpanded ? null : log._id)}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.25rem 0.5rem' }}
                      >
                        {isExpanded ? 'Hide Details' : 'View Details'}
                      </button>
                    </div>
                  </div>

                  {/* Metadata & Values Detail block */}
                  {isExpanded && (
                    <div className="animate-fade-in" style={{ 
                      marginTop: '1.25rem', 
                      borderTop: '1px solid var(--glass-border)', 
                      paddingTop: '1rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '1rem'
                    }}>
                      
                      {/* Connection details */}
                      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Globe size={14} />
                          IP: {log.ipAddress || 'unknown'}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Cpu size={14} />
                          Agent: {log.userAgent || 'unknown'}
                        </span>
                      </div>

                      {/* Values JSON Diff */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                        {log.oldValue && (
                          <div>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>PREVIOUS STATE</span>
                            <pre style={{ 
                              background: '#090d16', 
                              padding: '0.75rem', 
                              borderRadius: 'var(--radius-sm)', 
                              fontSize: '0.7rem', 
                              color: 'var(--text-secondary)',
                              overflowX: 'auto',
                              maxHeight: '120px'
                            }}>
                              {JSON.stringify(log.oldValue, null, 2)}
                            </pre>
                          </div>
                        )}

                        {log.newValue && (
                          <div>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>NEW STATE</span>
                            <pre style={{ 
                              background: '#090d16', 
                              padding: '0.75rem', 
                              borderRadius: 'var(--radius-sm)', 
                              fontSize: '0.7rem', 
                              color: '#fff',
                              overflowX: 'auto',
                              maxHeight: '120px'
                            }}>
                              {JSON.stringify(log.newValue, null, 2)}
                            </pre>
                          </div>
                        )}
                      </div>

                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
