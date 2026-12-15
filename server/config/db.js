const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connects Mongoose to MongoDB Atlas (via MONGODB_URI).
 * If MONGODB_URI is not configured (e.g. fresh GitHub clone without server/.env)
 * or USE_IN_MEMORY_DB=true, starts a local MongoDB instance automatically
 * so `npm install && npm start` always works out of the box.
 */
async function connectDB() {
  const useInMemory = process.env.USE_IN_MEMORY_DB === 'true';
  let uri = process.env.MONGODB_URI;
  const isMissingOrPlaceholder = !uri || uri.includes('<username>') || uri.includes('<db_password>');

  if (useInMemory || isMissingOrPlaceholder) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    if (isMissingOrPlaceholder && !useInMemory) {
      console.log('[DB] No MONGODB_URI found in server/.env — started built-in local MongoDB so the app runs immediately.');
      console.log('[DB] To connect to MongoDB Atlas instead, copy server/.env.example to server/.env and set MONGODB_URI.');
    } else {
      console.log('[DB] Using local in-memory MongoDB instance.');
    }
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000
    });
  } catch (err) {
    if (!useInMemory && !isMissingOrPlaceholder) {
      console.error('[DB] Failed to connect to MongoDB Atlas:', err.message);
      console.error('[DB] Tip: Check your Atlas Network Access IP whitelist (allow 0.0.0.0/0 for college/other laptops) and credentials in server/.env.');
    }
    throw err;
  }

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
