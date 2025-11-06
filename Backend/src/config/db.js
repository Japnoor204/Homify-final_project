const mongoose = require('mongoose');
require('dotenv').config();

let hasConnected = false;

async function connectToDatabase() {
  if (hasConnected) return;

  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGODB_URI/MONGO_URI is not set');
  }

  await mongoose.connect(mongoUri, {
    // options can be added as needed
  });

  hasConnected = true;
}

module.exports = { connectToDatabase };
