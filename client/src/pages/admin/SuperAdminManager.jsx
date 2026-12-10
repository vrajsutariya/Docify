import React, { useState, useEffect, useCallback } from 'react';
import {
  Crown,
  UserPlus,
  ShieldCheck,
  ShieldOff,
  Edit3,
  Trash2,
  Search,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Users,
  Shield,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { adminService } from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  role: 'admin',
  preferredLanguage: 'en',
  theme: 'dark',
};

export const SuperAdminManager = ({ onDataChanged }) => {
  const { user: currentAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  // Create / Edit Modal State
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [isSaving, setIsSaving] = useState(false);

  // Delete / Remove Admin Modal State
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const showSuccess = (msg) => {
    setActionSuccess(msg);
    setTimeout(() => setActionSuccess(null), 3500);
  };

  const fetchAllAccounts = useCallback(async (silent = false) => {
    try {
      if (!silent) setIsLoading(true);
      const res = await adminService.getUsers({
        page: 1,
        limit: 100,
        search,
        role: roleFilter !== 'all' ? roleFilter : undefined,
      });
      if (res?.data?.users) {
        setUsers(res.data.users);
      }
    } catch (err) {
      if (!silent) setError(err?.message || 'Failed to load accounts.');
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAllAccounts(false);
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchAllAccounts]);

  // Auto-refresh every 10 seconds when no modal is open
  useEffect(() => {
    if (formModalOpen || deleteTarget) return;
    const interval = setInterval(() => {
      fetchAllAccounts(true);
    }, 10000);
    return () => clearInterval(interval);
  }, [fetchAllAccounts, formModalOpen, deleteTarget]);

  const openCreateModal = (defaultRole = 'admin') => {
    setEditingUser(null);
    setFormData({ ...INITIAL_FORM, role: defaultRole });
    setError(null);
    setFormModalOpen(true);
  };

  const openEditModal = (account) => {
    setEditingUser(account);
    setFormData({
      name: account.name || '',
      email: account.email || '',
      password: '',
      role: account.role === 'super_admin' ? 'super_admin' : account.role || 'user',
      preferredLanguage: account.preferredLanguage || 'en',
      theme: account.theme || 'dark',
    });
    setError(null);
    setFormModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.name.trim() || !formData.email.trim()) {
      setError('Name and email are required.');
      return;
    }
    if (!editingUser && formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (editingUser && formData.password && formData.password.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }

    try {
      setIsSaving(true);
      if (editingUser) {
        const payload = {
          name: formData.name.trim(),
          email: formData.email.trim(),
          preferredLanguage: formData.preferredLanguage,
          theme: formData.theme,
        };
        if (editingUser.role !== 'super_admin') {
          payload.role = formData.role;
        }
        if (formData.password.trim()) {
          payload.password = formData.password.trim();
        }
        const res = await adminService.updateUser(editingUser._id, payload);
        const updated = res?.data?.user;
        if (updated) {
          setUsers((prev) => prev.map((u) => (u._id === updated._id ? { ...u, ...updated } : u)));
        }
        showSuccess(`Updated ${formData.email} successfully.`);
      } else {
        const res = await adminService.createUserOrAdmin({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          role: formData.role,
          preferredLanguage: formData.preferredLanguage,
          theme: formData.theme,
        });
        const created = res?.data?.user;
        if (created) {
          setUsers((prev) => [created, ...prev]);
        }
        showSuccess(`${formData.role === 'admin' ? 'Admin' : 'User'} ${formData.email} created successfully.`);
      }
      setFormModalOpen(false);
      await fetchAllAccounts(true);
      if (onDataChanged) onDataChanged();
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Operation failed.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRoleChange = async (account, targetRole) => {
    try {
      setError(null);
      await adminService.updateUserRole(account._id, targetRole);
      setUsers((prev) => prev.map((u) => (u._id === account._id ? { ...u, role: targetRole } : u)));
      showSuccess(
        targetRole === 'admin'
          ? `${account.email} promoted to Admin.`
          : `${account.email} demoted to Regular User.`
      );
      await fetchAllAccounts(true);
      if (onDataChanged) onDataChanged();
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to update role.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      setError(null);
      await adminService.deleteUser(deleteTarget._id);
      setUsers((prev) => prev.filter((u) => u._id !== deleteTarget._id));
      showSuccess(`Removed ${deleteTarget.role === 'admin' ? 'admin' : 'user'} ${deleteTarget.email}.`);
      setDeleteTarget(null);
      await fetchAllAccounts(true);
      if (onDataChanged) onDataChanged();
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to remove account.');
    } finally {
      setIsDeleting(false);
    }
  };

  const adminCount = users.filter((u) => ['admin', 'super_admin'].includes(u.role)).length;
  const userCount = users.filter((u) => u.role === 'user').length;

  return (
    <div className="space-y-5">
      {/* Super Admin Action Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 border border-accent/30 bg-accent/5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-accent-dark dark:text-accent-light">
                Super Admin Authority
              </p>
              <p className="text-lg font-heading font-extrabold text-light-heading dark:text-dark-heading mt-0.5">
                {adminCount} Active Admins
              </p>
              <p className="text-[11px] text-light-body dark:text-dark-body">
                {userCount} regular users in directory
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-accent/15 text-accent-dark dark:text-accent-light">
              <Crown className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-4 border border-light-border dark:border-dark-border md:col-span-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-heading font-bold text-light-heading dark:text-dark-heading">
              Admin & User Controls
            </h3>
            <p className="text-xs text-light-body dark:text-dark-body">
              Add new admins, remove admins, promote users to admin, or insert & update any account. Changes sync automatically.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <Button
              variant="primary"
              size="sm"
              leftIcon={UserPlus}
              onClick={() => openCreateModal('admin')}
            >
              Add Admin
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={Users}
              onClick={() => openCreateModal('user')}
            >
              Create User
            </Button>
          </div>
        </Card>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-body dark:text-dark-body" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search admins or users..."
            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl text-xs sm:text-sm bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-heading dark:text-dark-heading focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-xs">
            {[
              { id: 'all', label: 'All' },
              { id: 'admin', label: 'Admins' },
              { id: 'user', label: 'Users' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRoleFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  roleFilter === tab.id
                    ? 'bg-accent text-black font-bold'
                    : 'text-light-body dark:text-dark-body hover:text-light-heading dark:hover:text-dark-heading'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchAllAccounts(false)}
            disabled={isLoading}
            leftIcon={RefreshCw}
          >
            Sync
          </Button>
        </div>
      </div>

      {actionSuccess && (
        <div className="flex items-center gap-2 p-3 text-xs rounded-xl bg-status-success/10 text-status-success border border-status-success/20">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-3 text-xs rounded-xl bg-status-danger/10 text-status-danger border border-status-danger/20">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Accounts Table */}
      <Card className="p-0 overflow-hidden border border-light-border dark:border-dark-border">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-light-bg dark:bg-dark-bg border-b border-light-border dark:border-dark-border text-light-body dark:text-dark-body uppercase tracking-wider font-mono text-[10px]">
              <tr>
                <th className="py-3 px-4">Account</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Docs</th>
                <th className="py-3 px-4">Joined</th>
                <th className="py-3 px-4 text-right">Super Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border dark:divide-dark-border">
              {users.map((u) => {
                const isSuper = u.role === 'super_admin';
                const isAdmin = u.role === 'admin';
                const isSelf = u._id === currentAdmin?._id || u._id === currentAdmin?.id;

                return (
                  <tr key={u._id} className="hover:bg-light-surface/60 dark:hover:bg-dark-surface/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-accent/10 border border-accent/20 text-accent-dark dark:text-accent-light flex items-center justify-center font-bold font-mono text-xs shrink-0">
                          {u.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <div className="truncate">
                          <p className="font-semibold text-light-heading dark:text-dark-heading truncate flex items-center gap-1.5">
                            {u.name}
                            {isSelf && (
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-accent/20 text-accent-dark dark:text-accent-light font-bold">
                                You
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-light-body dark:text-dark-body truncate">{u.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <Badge
                        variant={isSuper ? 'brand' : isAdmin ? 'brand' : 'neutral'}
                        size="sm"
                        icon={isSuper ? Crown : isAdmin ? ShieldCheck : Shield}
                      >
                        {isSuper ? 'Super Admin' : isAdmin ? 'Admin' : 'User'}
                      </Badge>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-light-heading dark:text-dark-heading">
                      {u.documentsCount || 0}
                    </td>

                    <td className="py-3.5 px-4 text-light-body dark:text-dark-body text-[11px]">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {!isSuper && (
                          <>
                            {isAdmin ? (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleRoleChange(u, 'user')}
                                leftIcon={ArrowDownRight}
                                className="text-[11px] h-7 px-2"
                                title="Demote admin to regular user"
                              >
                                Demote
                              </Button>
                            ) : (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleRoleChange(u, 'admin')}
                                leftIcon={ArrowUpRight}
                                className="text-[11px] h-7 px-2 border-accent/40 text-accent-dark dark:text-accent-light"
                                title="Promote user to admin"
                              >
                                Make Admin
                              </Button>
                            )}
                          </>
                        )}

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(u)}
                          leftIcon={Edit3}
                          className="text-[11px] h-7 px-2"
                          title="Edit account"
                        >
                          Edit
                        </Button>

                        {!isSuper && !isSelf && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteTarget(u)}
                            className="text-status-danger hover:bg-status-danger/10 h-7 px-2 text-[11px]"
                            leftIcon={Trash2}
                            title={isAdmin ? 'Remove Admin' : 'Delete User'}
                          >
                            {isAdmin ? 'Remove Admin' : 'Delete'}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {users.length === 0 && !isLoading && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-light-body dark:text-dark-body">
                    No accounts found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Insert / Update Modal */}
      <Modal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingUser ? `Update ${editingUser.name}` : `Create ${formData.role === 'admin' ? 'Admin' : 'User'}`}
        description={
          editingUser
            ? 'Modify account profile, credentials, or role permissions.'
            : 'Insert a new account into the Docify platform.'
        }
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setFormModalOpen(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleFormSubmit} isLoading={isSaving}>
              {editingUser ? 'Save Changes' : 'Create Account'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleFormSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-light-heading dark:text-dark-heading mb-1">Full Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g. Alex Morgan"
              className="w-full px-3 py-2 rounded-xl bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border text-light-heading dark:text-dark-heading focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          <div>
            <label className="block font-semibold text-light-heading dark:text-dark-heading mb-1">Email Address</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
              placeholder="admin@docify.com"
              className="w-full px-3 py-2 rounded-xl bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border text-light-heading dark:text-dark-heading focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          <div>
            <label className="block font-semibold text-light-heading dark:text-dark-heading mb-1">
              {editingUser ? 'New Password (leave blank to keep current)' : 'Password'}
            </label>
            <input
              type="password"
              required={!editingUser}
              value={formData.password}
              onChange={(e) => setFormData((p) => ({ ...p, password: e.target.value }))}
              placeholder="Minimum 6 characters"
              className="w-full px-3 py-2 rounded-xl bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border text-light-heading dark:text-dark-heading focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          {(!editingUser || editingUser.role !== 'super_admin') && (
            <div>
              <label className="block font-semibold text-light-heading dark:text-dark-heading mb-1">Role</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData((p) => ({ ...p, role: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border text-light-heading dark:text-dark-heading focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="admin">Admin</option>
                <option value="user">Regular User</option>
              </select>
            </div>
          )}
        </form>
      </Modal>

      {/* Delete / Remove Admin Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={deleteTarget?.role === 'admin' ? 'Remove Admin Account' : 'Delete User Account'}
        description={`Are you sure you want to permanently remove ${deleteTarget?.email}?`}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(null)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleDeleteConfirm}
              isLoading={isDeleting}
              className="bg-status-danger hover:bg-status-danger/90 text-white"
            >
              {deleteTarget?.role === 'admin' ? 'Remove Admin' : 'Delete User'}
            </Button>
          </>
        }
      >
        <p className="text-xs text-light-body dark:text-dark-body">
          This will permanently remove <strong className="text-light-heading dark:text-dark-heading">{deleteTarget?.email}</strong> and purge their associated documents, datasets, quizzes, and history.
        </p>
      </Modal>
    </div>
  );
};

export default SuperAdminManager;
