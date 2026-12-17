import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { History } from '../models/History.js';
import { Document } from '../models/Document.js';
import { Dataset } from '../models/Dataset.js';
import { Summary } from '../models/Summary.js';
import { Quiz } from '../models/Quiz.js';
import { User } from '../models/User.js';
import { logActivity } from '../services/loggerService.js';
import { successResponse, errorResponse } from '../utils/responseWrapper.js';
import { resolveUploadPath } from '../utils/paths.js';

const syncUserStorageBytes = async (userId) => {
  const [docs, datasets] = await Promise.all([
    Document.find({ userId }).select('fileSize'),
    Dataset.find({ userId }).select('fileSize'),
  ]);
  const totalBytes =
    docs.reduce((sum, d) => sum + (d.fileSize || 0), 0) +
    datasets.reduce((sum, ds) => sum + (ds.fileSize || 0), 0);
  await User.findByIdAndUpdate(userId, { storageUsedBytes: totalBytes }).catch(() => {});
  return totalBytes;
};

const removeUnderlyingItem = async (item) => {
  if (!item?.itemId || !mongoose.Types.ObjectId.isValid(item.itemId)) return;
  try {
    if (item.itemType === 'document') {
      const doc = await Document.findByIdAndDelete(item.itemId);
      if (doc?.fileName) {
        const filePath = resolveUploadPath(doc.fileName);
        if (fs.existsSync(filePath)) {
          await fs.promises.unlink(filePath).catch(() => {});
        }
      }
      await Promise.all([
        Summary.deleteMany({ documentId: item.itemId }).catch(() => {}),
        Quiz.deleteMany({ documentId: item.itemId }).catch(() => {}),
      ]);
    } else if (item.itemType === 'dataset') {
      const ds = await Dataset.findByIdAndDelete(item.itemId);
      if (ds?.fullDataFilePath && fs.existsSync(ds.fullDataFilePath)) {
        await fs.promises.unlink(ds.fullDataFilePath).catch(() => {});
      }
    } else if (item.itemType === 'quiz') {
      await Quiz.findByIdAndDelete(item.itemId);
    }
  } catch (err) {
    console.warn('[HistoryController] removeUnderlyingItem warning:', err?.message);
  }
};

/**
 * @route   GET /api/history
 * @desc    Get user's chronological activity timeline with filtering
 * @access  Protected
 */
export const getUserHistory = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const { module, itemType, search } = req.query;

    const filter = { userId };
    if (module && module !== 'all') filter.module = module;
    if (itemType && itemType !== 'all') filter.itemType = itemType;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { summary: { $regex: search, $options: 'i' } },
        { action: { $regex: search, $options: 'i' } },
      ];
    }

    // Ensure any existing Documents or Datasets without a History record are synced
    if (page === 1 && !search && (!module || module === 'all')) {
      const existingItemIds = await History.find({ userId }).distinct('itemId');
      const existingSet = new Set(existingItemIds.map((id) => id?.toString()));

      const [docs, datasets] = await Promise.all([
        Document.find({ userId }).sort({ createdAt: -1 }),
        Dataset.find({ userId }).sort({ createdAt: -1 }),
      ]);

      const missingEntries = [];
      docs.forEach((doc) => {
        if (!existingSet.has(doc._id.toString())) {
          missingEntries.push({
            userId,
            itemType: 'document',
            itemId: doc._id,
            title: doc.originalName || doc.title,
            summary: `${doc.pageCount || 1} pages, ${((doc.fileSize || 0) / 1024).toFixed(1)} KB`,
            action: 'Document Analysis & Abstract',
            module: 'documind',
            isFavorite: doc.isFavorite || false,
          });
        }
      });

      datasets.forEach((ds) => {
        if (!existingSet.has(ds._id.toString())) {
          missingEntries.push({
            userId,
            itemType: 'dataset',
            itemId: ds._id,
            title: ds.originalName || ds.name,
            summary: `${ds.rowCount || 0} rows, ${ds.columnCount || 0} columns`,
            action: 'Data Profiling & Visualization',
            module: 'datainsight',
            isFavorite: ds.isFavorite || false,
          });
        }
      });

      if (missingEntries.length > 0) {
        await History.insertMany(missingEntries);
      }
    }

    const total = await History.countDocuments(filter);
    const items = await History.find(filter)
      .sort({ updatedAt: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return successResponse(
      res,
      {
        items,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
      'User history retrieved'
    );
  } catch (err) {
    next(err);
  }
};

/**
 * @route   POST /api/history/favorite/:id
 * @desc    Toggle favorite / bookmark status on any history entry or document
 * @access  Protected
 */
export const toggleFavorite = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const { id } = req.params;

    // 1. Try finding in History model
    let historyItem = await History.findOne({ _id: id, userId });

    if (!historyItem) {
      // 2. Try finding by itemId (e.g. Document ID, Dataset ID, Quiz ID)
      historyItem = await History.findOne({ itemId: id, userId });
    }

    if (historyItem) {
      historyItem.isFavorite = !historyItem.isFavorite;
      await historyItem.save();

      // Sync with parent entity if applicable
      if (historyItem.itemType === 'document' && historyItem.itemId) {
        await Document.findByIdAndUpdate(historyItem.itemId, { isFavorite: historyItem.isFavorite });
      } else if (historyItem.itemType === 'dataset' && historyItem.itemId) {
        await Dataset.findByIdAndUpdate(historyItem.itemId, { isFavorite: historyItem.isFavorite });
      }

      await logActivity({
        userId,
        userEmail: req.user?.email,
        action: historyItem.isFavorite ? 'FAVORITE_ADD' : 'FAVORITE_REMOVE',
        module: historyItem.module || 'documind',
        details: `${historyItem.isFavorite ? 'Pinned' : 'Unpinned'} ${historyItem.title}`,
      });

      return successResponse(
        res,
        { item: historyItem },
        historyItem.isFavorite ? 'Added to favorites' : 'Removed from favorites'
      );
    }

    // 3. If item doesn't exist in history yet, check if it's a Document or Dataset
    const doc = await Document.findOne({ _id: id, userId });
    if (doc) {
      doc.isFavorite = !doc.isFavorite;
      await doc.save();

      const created = await History.create({
        userId,
        itemType: 'document',
        itemId: doc._id,
        title: doc.originalName || doc.title,
        summary: `${doc.pageCount || 1} pages`,
        action: 'Document Analysis',
        module: 'documind',
        isFavorite: doc.isFavorite,
      });

      return successResponse(
        res,
        { item: created },
        doc.isFavorite ? 'Added to favorites' : 'Removed from favorites'
      );
    }

    return errorResponse(res, 'Item not found to toggle favorite.', 404);
  } catch (err) {
    next(err);
  }
};

/**
 * @route   GET /api/history/favorites
 * @desc    Get all bookmarked / starred items for quick 1-click access
 * @access  Protected
 */
export const getUserFavorites = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;

    const favorites = await History.find({ userId, isFavorite: true }).sort({ updatedAt: -1, createdAt: -1 });

    return successResponse(res, { favorites }, 'Favorites retrieved');
  } catch (err) {
    next(err);
  }
};

/**
 * @route   DELETE /api/history/clear
 * @desc    Clear user activity timeline (preserves favorites by default)
 * @access  Protected
 */
export const clearUserHistory = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const { includeFavorites = false } = req.body;

    const condition = { userId };
    if (!includeFavorites) {
      condition.isFavorite = { $ne: true };
    }

    const toDelete = await History.find(condition);
    await Promise.all(toDelete.map((item) => removeUnderlyingItem(item)));
    const result = await History.deleteMany(condition);
    await syncUserStorageBytes(userId);

    await logActivity({
      userId,
      userEmail: req.user?.email,
      action: 'HISTORY_CLEARED',
      module: 'documind',
      details: `Cleared ${result.deletedCount} history entries`,
    });

    return successResponse(
      res,
      { deletedCount: result.deletedCount },
      'History cleared successfully'
    );
  } catch (err) {
    next(err);
  }
};

/**
 * @route   DELETE /api/history/:id
 * @desc    Delete a single history entry
 * @access  Protected
 */
export const deleteHistoryItem = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const { id } = req.params;

    const deleted = await History.findOneAndDelete({ _id: id, userId });
    if (!deleted) {
      return errorResponse(res, 'History item not found', 404);
    }

    await removeUnderlyingItem(deleted);
    if (deleted.itemId) {
      await History.deleteMany({ userId, itemId: deleted.itemId });
    }
    await syncUserStorageBytes(userId);

    return successResponse(res, { id: deleted._id }, 'History item deleted');
  } catch (err) {
    next(err);
  }
};
