import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Connects to MongoDB Atlas using Mongoose.
 * Logs only safe host/database metadata (never the URI or credentials).
 */
export const connectDB = async () => {
  if (!env.mongoUri) {
    throw new Error('MONGODB_URI is not configured.');
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`MongoDB Atlas connected: host=${conn.connection.host} db=${conn.connection.name}`);
  return conn;
};
