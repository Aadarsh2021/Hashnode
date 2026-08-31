const mongoose = require('mongoose');

let mongodInstance = null;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction) {
    if (!uri) {
      console.error('[Database Error] MONGODB_URI environment variable is missing in production.');
      process.exit(1);
    }

    try {
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 10000,
      });
      console.log(`[Database] MongoDB Atlas connected: ${conn.connection.host}`);
    } catch (err) {
      console.error('[Database Error] Failed to connect to MongoDB Atlas:', err.message);
      process.exit(1);
    }
  } else {
    // Development mode: Try external local URI first, fallback to in-memory server if unreachable
    try {
      const conn = await mongoose.connect(uri || 'mongodb://127.0.0.1:27017/hashnode_dev', {
        serverSelectionTimeoutMS: 3000,
      });
      console.log(`[Database] MongoDB connected: ${conn.connection.host}`);
    } catch (initialErr) {
      console.warn(`[Database] External MongoDB unavailable (${initialErr.message}). Using isolated MongoMemoryServer for development...`);
      try {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        mongodInstance = await MongoMemoryServer.create();
        const memoryUri = mongodInstance.getUri();
        const memoryConn = await mongoose.connect(memoryUri);
        console.log(`[Database] In-memory MongoDB online: ${memoryConn.connection.host}`);
      } catch (fallbackErr) {
        console.error('[Database] Failed to initialize fallback database:', fallbackErr.message);
        process.exit(1);
      }
    }
  }

  // Handle runtime connection drop/reconnection events
  mongoose.connection.on('disconnected', () => {
    console.warn('[Database Warning] MongoDB connection disconnected.');
  });
  mongoose.connection.on('reconnected', () => {
    console.log('[Database] MongoDB reconnected successfully.');
  });

  // Auto-seed initial content in development if database is empty
  if (!isProduction || process.env.AUTO_SEED === 'true') {
    try {
      const Post = require('../models/Post');
      const count = await Post.countDocuments();
      if (count === 0) {
        console.log('[Database] Database is empty, seeding demo developer posts...');
        const { seedInitialData } = require('../utils/seedHelper');
        await seedInitialData();
      }
    } catch (seedErr) {
      console.warn('[Database] Auto-seed check skipped:', seedErr.message);
    }
  }
};

module.exports = { connectDB };
