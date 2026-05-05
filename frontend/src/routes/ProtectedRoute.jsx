// src/routes/ProtectedRoute.jsx
// Wraps pages that require authentication or a specific role.
// Redirects to /login if not logged in, or /dashboard if wrong role.

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Requires login
export const ProtectedRoute = ({ children }) => {
  const { isLoggedIn, loading } = useAuth();
  if (loading) return null;
  return isLoggedIn ? children : <Navigate to="/login" replace />;
};

// Requires admin role
export const AdminRoute = ({ children }) => {
  const { isLoggedIn, isAdmin, loading } = useAuth();
  if (loading) return null;
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
};
