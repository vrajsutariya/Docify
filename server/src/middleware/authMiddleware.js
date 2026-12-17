import jwt from 'jsonwebtoken';
import { errorResponse } from '../utils/responseWrapper.js';
import { User } from '../models/User.js';
import { getJwtSecret } from '../utils/jwt.js';

export const requireAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return errorResponse(res, 'Authentication token missing or invalid format', 401);
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, getJwtSecret());

    // Attach basic decoded payload
    req.user = decoded;

    // Verify user still exists in database
    const user = await User.findById(decoded.id || decoded._id).select('-password');
    if (!user) {
      return errorResponse(res, 'User associated with this token no longer exists', 401);
    }

    req.currentUser = user;
    next();
  } catch (error) {
    return errorResponse(res, 'Invalid, expired, or malformed authentication token', 401, error);
  }
};

/**
 * Attaches req.user and req.currentUser if a valid Bearer token is provided,
 * otherwise proceeds without error (for endpoints supporting both public & authenticated users).
 */
export const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id || decoded._id).select('-password');
    if (user) {
      req.user = decoded;
      req.currentUser = user;
    }
  } catch {
    // Ignore invalid/expired optional token and continue as anonymous
  }
  return next();
};

export default requireAuth;
