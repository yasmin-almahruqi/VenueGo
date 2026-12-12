// Creates the Admin account once. Run: npm run seed:admin
// The Admin cannot register from the website (FR-02).
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { User } = require('../models/User');

async function seed() {
  await connectDB(process.env.MONGO_URI);

  const email = (process.env.ADMIN_EMAIL || '').toLowerCase();
  const exists = await User.findOne({ email });
  if (exists) {
    console.log(`The Admin account ${email} already exists.`);
  } else {
    await User.create({
      name: process.env.ADMIN_NAME || 'VenueGo Admin',
      email,
      phone: process.env.ADMIN_PHONE || '91234567',
      password: process.env.ADMIN_PASSWORD,
      role: 'admin',
    });
    console.log(`Admin account created: ${email}`);
  }
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Could not create the Admin account:', err.message);
  process.exit(1);
});
