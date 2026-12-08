const mongoose = require('mongoose');
const env = require('./env');

mongoose.set('strictQuery', true);

const READY_STATE_LABELS = Object.freeze({
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
});

/** Connect to MongoDB using Mongoose with clean lifecycle logging. */
async function connectDatabase() {
  const connection = await mongoose.connect(env.mongodbUri, {
    serverSelectionTimeoutMS: 6000,
    socketTimeoutMS: 45000,
  });

  const { host, name } = connection.connection;
  console.log(`[MongoDB] Connected: ${host}/${name}`);
  return connection;
}

/** Close the active Mongoose connection cleanly during shutdown. */
async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    console.log('[MongoDB] Connection closed');
  }
}

/** Return readable MongoDB connection health metadata. */
function getDatabaseStatus() {
  return {
    readyState: mongoose.connection.readyState,
    status: READY_STATE_LABELS[mongoose.connection.readyState] || 'unknown',
    name: mongoose.connection.name || null,
  };
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
  getDatabaseStatus,
};

