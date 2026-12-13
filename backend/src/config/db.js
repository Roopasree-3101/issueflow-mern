import mongoose from 'mongoose';

/**
 * Connect to MongoDB using the provided connection string.
 * Exits the process on initial connection failure so the server does not run without a database.
 */
export async function connectDB(mongoUri) {
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
}
