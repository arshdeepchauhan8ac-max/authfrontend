import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import CreateTaskPage from './pages/CreateTaskPage';
import AuditLogsPage from './pages/AuditLogsPage';
import { authService } from './services/authService';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user session exists in localStorage
    const savedUser = authService.getCurrentUser();
    if (savedUser) {
      setUser(savedUser);
      // Fetch fresh profile from API to ensure session is valid
      authService.fetchProfile()
        .then(freshUser => setUser(freshUser))
        .catch(() => {
          authService.logout();
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const handleLogout = () => {
    authService.logout();
    setUser(null);
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        height: '100vh',
        width: '100vw',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-secondary)'
      }}>
        Initializing workspace...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route 
          path="/login" 
          element={user ? <Navigate to="/" replace /> : <LoginPage onLoginSuccess={setUser} />} 
        />
        <Route 
          path="/register" 
          element={user ? <Navigate to="/" replace /> : <RegisterPage />} 
        />

        {/* Protected Dashboard Routes */}
        <Route 
          path="/" 
          element={
            user ? (
              <div className="dashboard-layout animate-fade-in">
                <Sidebar user={user} onLogout={handleLogout} />
                <DashboardPage user={user} />
              </div>
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />

        <Route 
          path="/create-task" 
          element={
            user && (user.role === 'Admin' || user.role === 'Super Admin' || user.role === 'Team Lead') ? (
              <div className="dashboard-layout animate-fade-in">
                <Sidebar user={user} onLogout={handleLogout} />
                <CreateTaskPage user={user} />
              </div>
            ) : (
              <Navigate to="/" replace />
            )
          } 
        />

        <Route 
          path="/logs" 
          element={
            user && (user.role === 'Admin' || user.role === 'Super Admin') ? (
              <div className="dashboard-layout animate-fade-in">
                <Sidebar user={user} onLogout={handleLogout} />
                <AuditLogsPage user={user} />
              </div>
            ) : (
              <Navigate to="/" replace />
            )
          } 
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
