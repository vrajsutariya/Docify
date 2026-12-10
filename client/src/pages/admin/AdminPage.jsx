import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  BarChart3,
  Users,
  Activity,
  RefreshCw,
  Crown,
} from 'lucide-react';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { adminService } from '../../services/adminService';
import { AdminDashboard } from './AdminDashboard';
import { UsersManager } from './UsersManager';
import { ActivityLogs } from './ActivityLogs';
import { SuperAdminManager } from './SuperAdminManager';

export const AdminPage = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isSuperAdmin = user?.role === 'super_admin';
  const [activeTab, setActiveTab] = useState(() =>
    location.pathname.endsWith('/manage') && isSuperAdmin ? 'super-admin' : 'analytics'
  );
  const [statsData, setStatsData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (location.pathname.endsWith('/manage') && isSuperAdmin) {
      setActiveTab('super-admin');
    } else if (location.pathname === '/admin' && activeTab === 'super-admin') {
      setActiveTab('analytics');
    }
  }, [location.pathname, isSuperAdmin]);

  const fetchStats = useCallback(async (silent = false) => {
    try {
      if (!silent) setIsLoading(true);
      const res = await adminService.getStats();
      if (res?.data) {
        setStatsData(res.data);
      }
    } catch (err) {
      console.warn('[AdminPage] Failed to fetch system stats:', err.message);
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats(false);
    const interval = setInterval(() => {
      fetchStats(true);
    }, 10000);
    return () => clearInterval(interval);
  }, [fetchStats]);

  const tabs = [
    { id: 'analytics', label: 'System Analytics & Storage', icon: BarChart3 },
    ...(isSuperAdmin
      ? [{ id: 'super-admin', label: 'Manage Admins & Roles', icon: Crown }]
      : []),
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'logs', label: 'Activity Logs & Audit', icon: Activity },
  ];

  const handleTabClick = (tabId) => {
    setActiveTab(tabId);
    if (tabId === 'super-admin') {
      navigate('/admin/manage', { replace: true });
    } else if (location.pathname !== '/admin') {
      navigate('/admin', { replace: true });
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto py-2">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-border dark:border-dark-border pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-light-heading dark:text-dark-heading tracking-tight">
              {t('nav.admin', 'Admin Control Center')}
            </h1>
            <Badge variant="brand" size="sm" icon={isSuperAdmin ? Crown : ShieldAlert}>
              {isSuperAdmin ? 'Super Admin' : 'Root Security'}
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-light-body dark:text-dark-body max-w-2xl">
            Real-time platform telemetry, user permission delegation, storage garbage collection, and compliance audit trail.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchStats(false)}
            isLoading={isLoading}
            leftIcon={RefreshCw}
          >
            Sync All
          </Button>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-b border-light-border dark:border-dark-border">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabClick(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                isActive
                  ? 'bg-accent text-black font-bold shadow-sm'
                  : 'bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-body dark:text-dark-body hover:border-accent'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tab View */}
      <div>
        {activeTab === 'analytics' && (
          <AdminDashboard statsData={statsData} onRefresh={() => fetchStats(true)} />
        )}
        {activeTab === 'super-admin' && isSuperAdmin && (
          <SuperAdminManager onDataChanged={() => fetchStats(true)} />
        )}
        {activeTab === 'users' && <UsersManager onDataChanged={() => fetchStats(true)} />}
        {activeTab === 'logs' && <ActivityLogs />}
      </div>
    </div>
  );
};

export default AdminPage;
