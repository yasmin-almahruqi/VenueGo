const jwt = require('jsonwebtoken');
const { User } = require('../models/User');

// Same rules as the register form in the React app
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[79]\d{7}$/; // Omani mobile number: 8 digits starting with 7 or 9

function makeToken(user) {
  // A-M1F3: the token expires after 24 hours
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '24h' });
}

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role };
}

// A-M1F1: POST /api/auth/register
async function register(req, res) {
  try {
    const { name, email, phone, password, role } = req.body;

    if (!name || !email || !phone || !password || !role) {
      return res.status(400).json({ message: 'Please fill in all the fields.' });
    }
    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (!PHONE_RE.test(String(phone).replace(/\s|\+968/g, ''))) {
      return res.status(400).json({ message: 'Please enter a valid Omani phone number (8 digits).' });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ message: 'The password must be at least 8 characters.' });
    }
    // Only customers and venue owners can register. The Admin account is created by the team.
    if (!['customer', 'owner'].includes(role)) {
      return res.status(400).json({ message: 'Please choose Customer or Venue Owner.' });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ message: 'This email is already registered.' });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      phone: String(phone).replace(/\s|\+968/g, ''),
      password,
      role,
    });
    return res.status(201).json({ message: 'Account created. You can log in now.', user: publicUser(user) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
}

// A-M1F2: POST /api/auth/login (one login page for all users)
async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter your email and password.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.checkPassword(password))) {
      return res.status(401).json({ message: 'The email or password is not correct.' });
    }

    return res.json({ token: makeToken(user), user: publicUser(user) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
}

// GET /api/auth/me: returns the logged-in user (used when the page is refreshed)
function me(req, res) {
  return res.json({ user: publicUser(req.user) });
}

module.exports = { register, login, me };
