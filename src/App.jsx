import React, { useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import AuthChoice from './pages/auth/AuthChoice';
import AdminLogin from './pages/auth/AdminLogin';
import UserLogin from './pages/auth/UserLogin';
import Register from './pages/auth/Register';
import UserDashboard from './pages/UserDashboard';
import StationDetails from './pages/StationDetails';
import OwnerDashboard from './pages/owner/OwnerDashboard';

function App() {
  const [currentUser, setCurrentUser] = useState(null);

  const handleLogin = (user) => setCurrentUser(user);
  const handleLogout = () => setCurrentUser(null);

  return (
    <Routes>
      <Route path="/" element={currentUser ? (
        currentUser.role === 'owner' || currentUser.role === 'admin'
          ? <Navigate to="/owner" replace /> : <Navigate to="/dashboard" replace />
      ) : <AuthChoice />} />

      <Route path="/login/admin" element={currentUser ? <Navigate to="/owner" replace /> : <AdminLogin onLogin={handleLogin} />} />
      <Route path="/login/user" element={currentUser ? <Navigate to="/dashboard" replace /> : <UserLogin onLogin={handleLogin} />} />
      <Route path="/register" element={currentUser ? <Navigate to="/dashboard" replace /> : <Register onLogin={handleLogin} />} />

      <Route path="/dashboard" element={currentUser ? <UserDashboard user={currentUser} onLogout={handleLogout} /> : <Navigate to="/" replace />} />
      <Route path="/station/:id" element={currentUser ? <StationDetails /> : <Navigate to="/" replace />} />
      <Route path="/owner" element={currentUser && (currentUser.role === 'owner' || currentUser.role === 'admin') ? <OwnerDashboard user={currentUser} onLogout={handleLogout} /> : <Navigate to="/" replace />} />
      <Route path="/admin" element={currentUser && currentUser.role === 'admin' ? <OwnerDashboard user={currentUser} onLogout={handleLogout} /> : <Navigate to="/" replace />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
