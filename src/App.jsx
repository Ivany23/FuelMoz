import React, { useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import AdminLogin from './pages/auth/AdminLogin';
import UserLogin from './pages/auth/UserLogin';
import Register from './pages/auth/Register';
import UserDashboard from './pages/UserDashboard';
import StationDetails from './pages/StationDetails';
import OwnerDashboard from './pages/owner/OwnerDashboard';
import FrentistaDashboard from './pages/frentista/FrentistaDashboard';

function App() {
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
      <Route path="/" element={
        currentUser ? (
          (currentUser.role === 'owner' || currentUser.role === 'admin') 
            ? <Navigate to="/owner-panel" replace /> 
            : currentUser.role === 'frentista'
            ? <Navigate to="/frentista" replace />
            : <Navigate to="/dashboard" replace />
        ) : <UserLogin onLogin={handleLogin} />
      } />

      <Route path="/admin-access" element={
        currentUser && (currentUser.role === 'admin' || currentUser.role === 'owner')
          ? <Navigate to="/owner-panel" replace /> 
          : <AdminLogin onLogin={handleLogin} />
      } />

      <Route path="/register" element={
        currentUser 
          ? <Navigate to={currentUser.role === 'frentista' ? "/frentista" : currentUser.role === 'user' ? "/dashboard" : "/owner-panel"} replace /> 
          : <Register onLogin={handleLogin} />
      } />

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

      <Route path="/frentista" element={
        currentUser && currentUser.role === 'frentista' 
          ? <FrentistaDashboard user={currentUser} onLogout={handleLogout} /> 
          : <Navigate to="/" replace />
      } />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
