import mongoose from 'mongoose';

// Define the connection interface for type safety
interface MongooseConnection {
  conn: mongoose.Connection | null;
  promise: Promise<mongoose.Connection> | null;
}

// Extend the global object to include our MongoDB connection cache
declare global {
  // This prevents redeclaration errors in development
  var mongoose: MongooseConnection | undefined;
}

// Get MongoDB URI from environment variables
const MONGODB_URI = process.env.MONGODB_URI;

// Throw error if MongoDB URI is not defined
if (!MONGODB_URI) {
  throw new Error(
    'Please define the MONGODB_URI environment variable inside .env'
  );
}

// Type assertion after validation - we know it's defined at this point
const mongoUri: string = MONGODB_URI;

/**
 * Global cache to prevent multiple connections during development.
 * In development, Next.js hot reloading can cause multiple connections,
 * so we cache the connection to reuse it across hot reloads.
 */
let cached: MongooseConnection = global.mongoose || {
  conn: null,
  promise: null,
};

// Store the cached connection in the global object
if (!global.mongoose) {
  global.mongoose = cached;
}

/**
 * Establishes a connection to MongoDB using Mongoose
 * @returns Promise<mongoose.Connection> - The MongoDB connection instance
 */
async function connectToDatabase(): Promise<mongoose.Connection> {
  // If we already have a connection, return it
  if (cached.conn) {
    console.log('📦 Using cached MongoDB connection');
    return cached.conn;
  }

  // If we don't have a promise, create one
  if (!cached.promise) {
    const options: mongoose.ConnectOptions = {
      bufferCommands: false, // Disable Mongoose buffering
      maxPoolSize: 10,       // Maximum number of connections in the pool
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
      family: 4,             // Use IPv4, skip trying IPv6
    };

    console.log('🔌 Connecting to MongoDB...');
    
    // Create the connection promise
    cached.promise = mongoose.connect(mongoUri, options).then((mongoose) => {
      console.log('✅ Successfully connected to MongoDB');
      return mongoose.connection;
    }).catch((error) => {
      console.error('❌ MongoDB connection error:', error);
      // Reset the promise on error so we can retry
      cached.promise = null;
      throw error;
    });
  }

  try {
    // Wait for the connection to be established
    cached.conn = await cached.promise;
  } catch (error) {
    // Reset both promise and connection on error
    cached.promise = null;
    cached.conn = null;
    throw error;
  }

  return cached.conn;
}

/**
 * Gracefully closes the MongoDB connection
 * Useful for cleanup in serverless environments
 */
async function disconnectFromDatabase(): Promise<void> {
  if (cached.conn) {
    await mongoose.disconnect();
    cached.conn = null;
    cached.promise = null;
    console.log('🔌 Disconnected from MongoDB');
  }
}

/**
 * Checks if we have an active MongoDB connection
 * @returns boolean - True if connected, false otherwise
 */
function isConnected(): boolean {
  return cached.conn?.readyState === 1;
}

// Export the connection function and utilities
export default connectToDatabase;
export { disconnectFromDatabase, isConnected };

// Export mongoose for use in models
export { mongoose };