
import 'dotenv/config';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure .env is loaded regardless of current working directory
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

import mongoose from 'mongoose';
import app from './app.js';
import { connectDB } from './config/db.js';
import { initCleanupScheduler } from './jobs/cleanupJob.js';
import { User } from './models/User.js';
import { getJwtSecret } from './utils/jwt.js';

const PORT = process.env.PORT || 5000;

const seedSuperAdmin = async () => {
  try {
    const isProd = process.env.NODE_ENV === 'production';
    const superAdminEmail = process.env.ADMIN_SEED_EMAIL?.trim().toLowerCase() || (isProd ? null : 'admin@docify.com');
    const superAdminPassword = process.env.ADMIN_SEED_PASSWORD || (isProd ? null : 'Admin@123');

    if (!superAdminEmail || !superAdminPassword) {
      return;
    }

    const existing = await User.findOne({ email: superAdminEmail });
    if (!existing) {
      await User.create({
        name: 'Super Admin',
        email: superAdminEmail,
        password: superAdminPassword,
        role: 'super_admin',
      });
      console.log(`✅ Super Admin seeded (${superAdminEmail})`);
    } else if (existing.role !== 'super_admin') {
      existing.role = 'super_admin';
      await existing.save();
      console.log(`✅ Super Admin role ensured for ${superAdminEmail}`);
    }
  } catch (err) {
    console.error('⚠️ Failed to seed Super Admin:', err.message);
  }
};

// Start application
const startServer = async () => {
  try {
    // Validate critical security configuration before booting
    getJwtSecret();

    console.log('⏳ Connecting to MongoDB...');

    // Step 1: Connect Database (Lifecycle listeners configured in db.js)
    await connectDB();

    // Step 2: Verify connection
    if (mongoose.connection.readyState !== 1) {
      throw new Error('MongoDB is not connected!');
    }

    // Step 2.5: Ensure Super Admin account exists
    await seedSuperAdmin();

    // Step 3: Initialize cleanup scheduler
    initCleanupScheduler();

    // Step 4: Start HTTP server
    const server = app.listen(PORT, () => {
      console.log('===============================================');
      console.log('🚀 Docify API Server is Running!');
      console.log(`🔗 Port: ${PORT}`);
      console.log(
        `🌍 Environment: ${process.env.NODE_ENV || 'development'}`
      );
      console.log(
        `❤️ Health Check: http://localhost:${PORT}/api/health`
      );
      console.log('===============================================');
    });

    // Configure server timeouts for large PDF uploads and AI processing (5 minutes)
    server.timeout = 300000;
    server.keepAliveTimeout = 65000;
    server.headersTimeout = 66000;

    // Graceful shutdown
    const shutdown = async () => {
      console.log('\n⏳ Shutting down server...');

      server.close(async () => {
        try {
          await mongoose.connection.close();
          console.log('✅ MongoDB connection closed');
          process.exit(0);
        } catch (error) {
          console.error('❌ Shutdown error:', error.message);
          process.exit(1);
        }
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);

  } catch (error) {
    console.error('===============================================');
    console.error('❌ Server Startup Failed!');
    console.error(error.message);
    console.error('===============================================');

    process.exit(1);
  }
};

// Run application
startServer();
