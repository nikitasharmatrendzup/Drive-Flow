import mongoose from 'mongoose';
import { createApp } from './src/app.js';
import { connectDB } from './src/config/db.js';
import { env, validateEnv } from './src/config/env.js';

const startServer = async () => {
  try {
    validateEnv();
    await connectDB();

    const app = createApp();
    const server = app.listen(env.port, () => {
      console.log(`DriveFlow API listening on port ${env.port} (${env.nodeEnv})`);
    });

    const shutdown = async (signal) => {
      console.log(`Received ${signal}. Shutting down DriveFlow API gracefully...`);
      server.close(async () => {
        await mongoose.connection.close();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Failed to start DriveFlow API:', error.message);
    process.exit(1);
  }
};

startServer();
