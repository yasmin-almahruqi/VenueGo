const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// The three roles of VenueGo
const ROLES = ['customer', 'owner', 'admin'];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    // select: false means the password is never returned by queries unless we ask for it
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ROLES, default: 'customer' },
    // A-M1F7: forgot password code (saved hashed) and its expiry time
    resetCodeHash: { type: String, select: false },
    resetCodeExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

// A-M1F5: hash the password with bcrypt before saving it
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compares a typed password with the hashed one
userSchema.methods.checkPassword = function checkPassword(plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};

const User = mongoose.model('User', userSchema);

module.exports = { User, ROLES };
