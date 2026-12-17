import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { AdminRoute } from './AdminRoute';
import { AppLayout } from '../components/layout/AppLayout';
import { Loader } from '../components/common/Loader';

const lazyPage = (importer, exportName) =>
  lazy(() => importer().then((m) => ({ default: m[exportName] })));

// Public Pages
const Landing = lazyPage(() => import('../pages/Landing'), 'Landing');
const Login = lazyPage(() => import('../pages/Login'), 'Login');
const Register = lazyPage(() => import('../pages/Register'), 'Register');
const SharedQuizPage = lazyPage(() => import('../pages/quiz/SharedQuizPage'), 'SharedQuizPage');
const PrivacyPolicyPage = lazyPage(() => import('../pages/PrivacyPolicyPage'), 'PrivacyPolicyPage');
const TermsPage = lazyPage(() => import('../pages/TermsPage'), 'TermsPage');

// Protected Dashboard & Module Pages
const Dashboard = lazyPage(() => import('../pages/Dashboard'), 'Dashboard');
const HomePage = lazyPage(() => import('../pages/HomePage'), 'HomePage');
const DocuMindPage = lazyPage(() => import('../pages/documind/DocuMindPage'), 'DocuMindPage');
const DataInsightPage = lazyPage(() => import('../pages/datainsight/DataInsightPage'), 'DataInsightPage');
const SmartToolsPage = lazyPage(() => import('../pages/smarttools/SmartToolsPage'), 'SmartToolsPage');
const HistoryPage = lazyPage(() => import('../pages/HistoryPage'), 'HistoryPage');
const FavoritesPage = lazyPage(() => import('../pages/FavoritesPage'), 'FavoritesPage');
const SettingsPage = lazyPage(() => import('../pages/SettingsPage'), 'SettingsPage');
const AdminPage = lazyPage(() => import('../pages/admin/AdminPage'), 'AdminPage');

export const AppRoutes = () => {
  return (
    <Suspense fallback={<Loader fullPage size="md" />}>
      <Routes>
        {/* Public Marketing & Auth Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/quiz/share/:shareId" element={<SharedQuizPage />} />
        <Route path="/quiz/:shareId" element={<SharedQuizPage />} />

        {/* Protected Application Routes inside AppLayout (Main Layout Shell) */}
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/documind/*" element={<DocuMindPage />} />
          <Route path="/datainsight/*" element={<DataInsightPage />} />
          <Route path="/smarttools/*" element={<SmartToolsPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route
            path="/admin/*"
            element={
              <AdminRoute>
                <AdminPage />
              </AdminRoute>
            }
          />
        </Route>

        {/* Fallback to Landing */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
