import fs from 'fs/promises';
import path from 'path';
import { User } from '../models/User.js';
import { Document } from '../models/Document.js';
import { Summary } from '../models/Summary.js';
import { Dataset } from '../models/Dataset.js';
import { Quiz } from '../models/Quiz.js';
import { History } from '../models/History.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { ensureUploadsDir } from './paths.js';

export const GUEST_EMAIL_REGEX = /^guest(?:_[a-z0-9-]+)?@docify\.demo$/i;

export const isGuestEmail = (email) =>
  typeof email === 'string' && GUEST_EMAIL_REGEX.test(email.trim());

const safeUnlink = async (filePath) => {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch (err) {
    if (err?.code !== 'ENOENT') {
      console.warn(`[GuestCleanup] Could not remove file ${filePath}:`, err.message);
    }
  }
};

/**
 * Permanently deletes a guest account and all of its associated MongoDB records & files.
 * Strictly guarded to only ever delete accounts with a @docify.demo guest email.
 */
export const deleteGuestAccountAndData = async (userId) => {
  if (!userId) return { deleted: false, reason: 'missing_user_id' };

  const user = await User.findById(userId).select('_id email');
  if (!user) return { deleted: false, reason: 'not_found' };

  if (!isGuestEmail(user.email)) {
    return { deleted: false, reason: 'not_guest_account' };
  }

  const uploadsDir = ensureUploadsDir();

  // Remove uploaded files for documents & datasets
  const [docs, datasets] = await Promise.all([
    Document.find({ userId: user._id }).select('fileName').lean(),
    Dataset.find({ userId: user._id }).select('fullDataFilePath').lean(),
  ]);

  const fileRemovals = [];
  for (const doc of docs) {
    if (doc.fileName) {
      fileRemovals.push(safeUnlink(path.join(uploadsDir, path.basename(doc.fileName))));
    }
  }
  for (const ds of datasets) {
    if (ds.fullDataFilePath) {
      fileRemovals.push(safeUnlink(ds.fullDataFilePath));
    }
  }
  await Promise.allSettled(fileRemovals);

  // Remove all database records owned by this guest user
  await Promise.all([
    Document.deleteMany({ userId: user._id }),
    Summary.deleteMany({ userId: user._id }),
    Dataset.deleteMany({ userId: user._id }),
    Quiz.deleteMany({ userId: user._id }),
    History.deleteMany({ userId: user._id }),
    ActivityLog.deleteMany({ userId: user._id }),
  ]);

  await User.deleteOne({ _id: user._id });

  return { deleted: true, email: user.email, filesRemoved: fileRemovals.length };
};

/**
 * Sweeps stale guest accounts older than maxAgeMs (default 6 hours).
 */
export const cleanupStaleGuestAccounts = async (maxAgeMs = 6 * 60 * 60 * 1000) => {
  try {
    const cutoff = new Date(Date.now() - maxAgeMs);
    const staleGuests = await User.find({
      email: { $regex: GUEST_EMAIL_REGEX },
      createdAt: { $lt: cutoff },
    })
      .select('_id email')
      .lean();

    let removedCount = 0;
    for (const guest of staleGuests) {
      const result = await deleteGuestAccountAndData(guest._id);
      if (result.deleted) removedCount++;
    }

    if (removedCount > 0) {
      console.log(`[CleanupJob] Removed ${removedCount} stale guest account(s) and their data.`);
    }
  } catch (err) {
    console.error('[CleanupJob] Error during stale guest cleanup:', err.message);
  }
};
