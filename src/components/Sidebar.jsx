import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  CheckSquare, 
  List, 
  Plus, 
  LogOut, 
  User, 
  ShieldAlert 
} from 'lucide-react';

export default function Sidebar({ user, onLogout }) {
  const isAdmin = user?.role === 'Admin' || user?.role === 'Super Admin';
  const isLeadOrAdmin = isAdmin || user?.role === 'Team Lead';

  return (
    <aside className="glass-panel" style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      position: 'sticky',
      top: 0,
      borderRadius: 0,
      borderRight: '1px solid var(--glass-border)',
      borderTop: 'none',
      borderBottom: 'none',
      borderLeft: 'none',
      padding: '2rem 1.5rem',
      gap: '2.5rem',
      zIndex: 100
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{
          background: 'linear-gradient(135deg, var(--primary), var(--accent))',
          padding: '0.5rem',
          borderRadius: 'var(--radius-sm)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <CheckSquare size={24} color="#fff" />
        </div>
        <h1 style={{ 
          fontSize: '1.25rem', 
          fontWeight: 800, 
          letterSpacing: '-0.02em', 
          background: 'linear-gradient(to right, #fff, var(--text-secondary))', 
          WebkitBackgroundClip: 'text', 
          WebkitTextFillColor: 'transparent' 
        }}>
          TaskMaster
        </h1>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
        <NavLink 
          to="/" 
          end
          style={({ isActive }) => ({
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.75rem 1rem',
            color: isActive ? '#fff' : 'var(--text-secondary)',
            background: isActive ? 'var(--primary-glow)' : 'transparent',
            borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent',
            textDecoration: 'none',
            fontSize: '0.9rem',
            fontWeight: 600,
            borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
            transition: 'var(--transition-fast)'
          })}
        >
          <List size={18} />
          Tasks Board
        </NavLink>

        {isLeadOrAdmin && (
          <NavLink 
            to="/create-task" 
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem 1rem',
              color: isActive ? '#fff' : 'var(--text-secondary)',
              background: isActive ? 'var(--primary-glow)' : 'transparent',
              borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent',
              textDecoration: 'none',
              fontSize: '0.9rem',
              fontWeight: 600,
              borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
              transition: 'var(--transition-fast)'
            })}
          >
            <Plus size={18} />
            Create Task
          </NavLink>
        )}

        {isAdmin && (
          <NavLink 
            to="/logs" 
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem 1rem',
              color: isActive ? '#fff' : 'var(--text-secondary)',
              background: isActive ? 'var(--primary-glow)' : 'transparent',
              borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent',
              textDecoration: 'none',
              fontSize: '0.9rem',
              fontWeight: 600,
              borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
              transition: 'var(--transition-fast)'
            })}
          >
            <ShieldAlert size={18} />
            Audit Logs
          </NavLink>
        )}
      </nav>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div className="glass-card" style={{ padding: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{
            background: 'var(--bg-tertiary)',
            padding: '0.5rem',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid var(--glass-border)'
          }}>
            <User size={20} color="var(--primary)" />
          </div>
          <div style={{ overflow: 'hidden' }}>
            <p style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.firstName} {user?.lastName}
            </p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.email}
            </p>
            <span style={{ 
              display: 'inline-block',
              marginTop: '0.25rem',
              padding: '0.1rem 0.4rem',
              fontSize: '0.65rem',
              fontWeight: 700,
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(139, 92, 246, 0.1)',
              color: 'var(--primary)',
              border: '1px solid rgba(139, 92, 246, 0.2)'
            }}>
              {user?.role}
            </span>
          </div>
        </div>

        <button 
          onClick={onLogout}
          className="btn btn-secondary" 
          style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '0.5rem', padding: '0.6rem' }}
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
