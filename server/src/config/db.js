import mongoose from 'mongoose';
import net from 'net';

// Avoid Node.js 24 Happy Eyeballs race conditions with Atlas SRV hosts
net.setDefaultAutoSelectFamily(false);

let isLifecycleInitialized = false;
let isConnectedAndReady = false;

/**
 * Single source of truth for Mongoose connection lifecycle listeners.
 * Configured once to provide clear, robust monitoring without duplicate events
 * or destructive recursive reconnection loops.
 */
export const initMongooseLifecycleListeners = () => {
  if (isLifecycleInitialized) return;
  isLifecycleInitialized = true;

  mongoose.connection.on('connected', () => {
    isConnectedAndReady = true;
    const host = mongoose.connection.host || 'unknown';
    const port = mongoose.connection.port ? `:${mongoose.connection.port}` : '';
    const name = mongoose.connection.name || 'docify';
    console.log(`✅ MongoDB Connection Established: ${name} (${host}${port})`);
  });

  mongoose.connection.on('disconnected', () => {
    if (isConnectedAndReady) {
      console.log('⚠️ MongoDB Connection Lost- driver awaiting network restoration...');
      isConnectedAndReady = false;
    }
  });

  mongoose.connection.on('reconnected', () => {
    isConnectedAndReady = true;
    console.log(`🔄 MongoDB Connection Restored: ${mongoose.connection.name} (${mongoose.connection.host})`);
  });

  mongoose.connection.on('error', (err) => {
    // Only log active runtime errors; never force disconnect() inside error handlers,
    // as Mongoose's internal driver automatically manages transient pool recovery.
    if (isConnectedAndReady) {
      console.error('❌ MongoDB Connection Error:', err.message);
    }
  });
};

/**
 * Establishes a mandatory MongoDB Atlas connection using MONGO_URI.
 * Automatic fallback to Local MongoDB is disabled so application data is never split.
 */
export const connectDB = async () => {
  initMongooseLifecycleListeners();

  // If already connected, return existing connection immediately
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const primaryTarget = process.env.MONGO_URI?.trim();
  if (!primaryTarget) {
    throw new Error(
      'MONGO_URI is not configured in environment variables. MongoDB Atlas connection is required.'
    );
  }

  const baseOptions = {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    maxPoolSize: 3,
    family: 4,
    retryWrites: true,
    retryReads: true,
    autoIndex: true,
  };

  const masked = primaryTarget.replace(/:([^:@]{1,})@/, ':****@');
  const maxAttempts = 4;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      console.log(`🔌 Connecting to MongoDB Atlas (attempt ${attempt}/${maxAttempts}): ${masked}`);

      await mongoose.connect(primaryTarget, baseOptions);
      await mongoose.connection.db.admin().ping();

      isConnectedAndReady = true;
      console.log('===============================================');
      console.log(`✅ MongoDB Connected Successfully: ${mongoose.connection.name} (${mongoose.connection.host})`);
      console.log('===============================================');
      return mongoose.connection;
    } catch (primaryErr) {
      if (attempt < maxAttempts) {
        console.warn(`⚠️ MongoDB Atlas connection attempt ${attempt} failed (${primaryErr.message}). Retrying...`);
        if (mongoose.connection.readyState !== 0) {
          await mongoose.disconnect().catch(() => {});
        }
        await new Promise((r) => setTimeout(r, 1500));
        continue;
      }

      console.error(`❌ MongoDB Atlas connection failed: ${primaryErr.message}`);
      console.error('🛑 Automatic fallback to Local MongoDB is disabled. Stopping server startup.');
      throw primaryErr;
    }
  }
};

export default connectDB;
