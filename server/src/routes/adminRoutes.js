import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireAdmin, requireSuperAdmin } from '../middleware/adminMiddleware.js';
import {
  getSystemStats,
  getAllUsers,
  createUserOrAdmin,
  updateUser,
  updateUserRole,
  deleteUser,
  getActivityLogs,
  getStorageAnalytics,
  cleanupStorage,
} from '../controllers/adminController.js';

const router = Router();

// Apply auth & admin check to all admin routes
router.use(requireAuth, requireAdmin);

// System telemetry & metrics
router.get('/stats', getSystemStats);

// User & Admin management (CRUD & role promotion restricted to Super Admin)
router.get('/users', getAllUsers);
router.post('/users', requireSuperAdmin, createUserOrAdmin);
router.put('/users/:id', requireSuperAdmin, updateUser);
router.patch('/users/:id/role', requireSuperAdmin, updateUserRole);
router.delete('/users/:id', deleteUser);

// Audit logs
router.get('/logs', getActivityLogs);

// Storage management & garbage collection
router.get('/storage', getStorageAnalytics);
router.post('/cleanup-storage', cleanupStorage);

export default router;
