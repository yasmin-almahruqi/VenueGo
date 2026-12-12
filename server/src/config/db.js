const mongoose = require('mongoose');

// Connects to MongoDB using the connection string in .env
async function connectDB(uri) {
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');
}

module.exports = connectDB;
