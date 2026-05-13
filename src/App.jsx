import React, { useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import AdminLogin from './pages/auth/AdminLogin';
import UserLogin from './pages/auth/UserLogin';
import Register from './pages/auth/Register';
import UserDashboard from './pages/UserDashboard';
import StationDetails from './pages/StationDetails';
import OwnerDashboard from './pages/owner/OwnerDashboard';

function App() {
  // Stateless Auth: No localStorage. Resets on refresh.
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  const handleLogin = (user) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    navigate('/', { replace: true });
  };

  return (
    <Routes>
      {/* Root Path - Now defaults to User Login (Separated from Admin) */}
      <Route path="/" element={
        currentUser ? (
          (currentUser.role === 'owner' || currentUser.role === 'admin') 
            ? <Navigate to="/owner-panel" replace /> 
            : <Navigate to="/dashboard" replace />
        ) : <UserLogin onLogin={handleLogin} />
      } />

      {/* Admin Gate - Separate screen for Admins/Owners only */}
      <Route path="/admin-access" element={
        currentUser && (currentUser.role === 'admin' || currentUser.role === 'owner')
          ? <Navigate to="/owner-panel" replace /> 
          : <AdminLogin onLogin={handleLogin} />
      } />

      <Route path="/register" element={
        currentUser 
          ? <Navigate to={currentUser.role === 'user' ? "/dashboard" : "/owner-panel"} replace /> 
          : <Register onLogin={handleLogin} />
      } />

      {/* Protected Routes */}
      <Route path="/dashboard" element={
        currentUser ? <UserDashboard user={currentUser} onLogout={handleLogout} /> : <Navigate to="/" replace />
      } />

      <Route path="/station/:id" element={
        currentUser ? <StationDetails /> : <Navigate to="/" replace />
      } />

      <Route path="/owner-panel" element={
        currentUser && (currentUser.role === 'owner' || currentUser.role === 'admin') 
          ? <OwnerDashboard user={currentUser} onLogout={handleLogout} /> 
          : <Navigate to="/admin-access" replace />
      } />

      {/* Catch all - Redirect to User Login */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
