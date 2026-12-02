
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ admin = false, teacher = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="page-center">
        Loading your workspace…
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (admin && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  if (teacher && user.role !== 'teacher') {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
