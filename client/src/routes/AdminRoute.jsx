import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader } from '../components/common/Loader';

export const AdminRoute = ({ children }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-50 via-cyan-100/80 to-teal-50 dark:from-[#021218] dark:via-[#041E28] dark:to-[#03151C] text-light-body dark:text-dark-body p-6">
        <Loader
          size="lg"
          label="Verifying Administrative Privileges..."
          sublabel="Checking role-based access control and token permissions"
        />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Enforce role is 'admin' or 'super_admin'
  if (!['admin', 'super_admin'].includes(user?.role)) {
    return <Navigate to="/dashboard" state={{ unauthorized: true, from: location }} replace />;
  }

  return children ? children : <Outlet />;
};

export default AdminRoute;
