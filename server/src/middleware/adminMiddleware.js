import { errorResponse } from '../utils/responseWrapper.js';
import { User } from '../models/User.js';

/**
 * Helper to resolve the authenticated user's role
 */
const resolveUserRole = async (req) => {
  const userId = req.user?.id || req.user?._id || req.currentUser?._id;
  let role = req.user?.role || req.currentUser?.role;

  if (!role && userId) {
    const user = await User.findById(userId).select('role');
    role = user?.role;
  }
  return role;
};

/**
 * Middleware to restrict route execution exclusively to verified administrators (admin or super_admin)
 */
export const requireAdmin = async (req, res, next) => {
  try {
    if (!req.user && !req.currentUser) {
      return errorResponse(res, 'Authentication required to access admin resources.', 401);
    }

    const role = await resolveUserRole(req);

    if (!['admin', 'super_admin'].includes(role)) {
      return errorResponse(res, 'Access denied. Admin privileges required.', 403);
    }

    next();
  } catch (err) {
    console.error('[adminMiddleware] Error validating admin privileges:', err.message);
    return errorResponse(res, 'Authorization error occurred while verifying privileges.', 500);
  }
};

/**
 * Middleware to restrict route execution exclusively to the Super Admin
 */
export const requireSuperAdmin = async (req, res, next) => {
  try {
    if (!req.user && !req.currentUser) {
      return errorResponse(res, 'Authentication required to access super admin resources.', 401);
    }

    const role = await resolveUserRole(req);

    if (role !== 'super_admin') {
      return errorResponse(res, 'Access denied. Super Admin privileges required.', 403);
    }

    next();
  } catch (err) {
    console.error('[adminMiddleware] Error validating super admin privileges:', err.message);
    return errorResponse(res, 'Authorization error occurred while verifying privileges.', 500);
  }
};

export default requireAdmin;
