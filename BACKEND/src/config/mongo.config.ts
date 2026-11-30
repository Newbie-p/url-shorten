import mongoose from 'mongoose';
import { env } from './env.js';

const connectDB = async () => {
  try {
    console.log('Attempting to connect to MongoDB...');
    const conn = await mongoose.connect(env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Error connecting to MongoDB:", message);
    process.exit(1); // Exit if DB connection fails
  }
};

export default connectDB;