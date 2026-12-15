const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connects Mongoose to MongoDB Atlas (via MONGODB_URI).
 * Optionally starts an in-memory MongoDB server when USE_IN_MEMORY_DB=true
 * for local offline evaluation/testing without Atlas credentials.
 */
async function connectDB() {
  const useInMemory = process.env.USE_IN_MEMORY_DB === 'true';
  let uri = process.env.MONGODB_URI;

  if (useInMemory || !uri || uri.includes('<username>')) {
    if (!useInMemory) {
      throw new Error(
        'MONGODB_URI is missing or still contains placeholder values. Configure your MongoDB Atlas URI in .env (or set USE_IN_MEMORY_DB=true for offline demo mode).'
      );
    }
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log('[DB] Using local in-memory MongoDB instance for offline demo/testing.');
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000
  });

  console.log(`[DB] Connected to MongoDB: ${mongoose.connection.name}`);
  return mongoose.connection;
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
