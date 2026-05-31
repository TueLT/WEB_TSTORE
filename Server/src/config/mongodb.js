const mongoose = require('mongoose');

let connectionPromise = null;

const getMongoUri = () => String(process.env.MONGODB_URI || '').trim();

const connectMongoDB = async () => {
  const mongoUri = getMongoUri();

  if (!mongoUri) {
    throw new Error('Thieu MONGODB_URI trong Server/.env de ket noi MongoDB.');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!connectionPromise) {
    mongoose.set('strictQuery', true);
    mongoose.set('bufferCommands', false);

    connectionPromise = mongoose.connect(mongoUri, {
      dbName: process.env.MONGODB_DB_NAME || undefined,
      serverSelectionTimeoutMS: Number(process.env.MONGODB_TIMEOUT_MS || 10000),
    });
  }

  await connectionPromise;
  console.log(`[DB] MongoDB connected: ${mongoose.connection.name}`);
  return mongoose.connection;
};

const disconnectMongoDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  connectionPromise = null;
};

module.exports = {
  connectMongoDB,
  disconnectMongoDB,
  getMongoUri,
};
