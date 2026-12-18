const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models/User');
const sendEmail = require('../utils/sendEmail');

// Same rules as the register form in the React app
const NAME_RE = /^[A-Za-z ]+$/; // letters and spaces only
const EMAIL_RE = /^[^\s@]+@([A-Za-z0-9-]+\.)+[A-Za-z]{2,}$/; // any email provider, no spaces
// Omani mobile number: 8 digits that start with a range used in Oman (National Numbering Plan of the TRA):
// 71, 72, 74 to 79, 901 to 909 and 91 to 99. Not used: 70, 73 and 900.
const PHONE_RE = /^(7[124-9]\d|9[1-9]\d|90[1-9])\d{5}$/;

// Removes the spaces and the country code: "+968 9123 4567" becomes "91234567"
function cleanPhone(phone) {
  return String(phone).replace(/\s/g, '').replace(/^\+968/, '');
}

// Strong password rules: 8+ characters, capital, small, number, special character, no spaces
function passwordProblem(password) {
  const p = String(password || '');
  if (p.length < 8) return 'The password must be at least 8 characters.';
  if (/\s/.test(p)) return 'The password cannot have spaces.';
  if (!/[A-Z]/.test(p)) return 'The password must have a capital letter.';
  if (!/[a-z]/.test(p)) return 'The password must have a small letter.';
  if (!/[0-9]/.test(p)) return 'The password must have a number.';
  if (!/[^A-Za-z0-9\s]/.test(p)) return 'The password must have a special character (like ! @ # $).';
  return null;
}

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
    if (!NAME_RE.test(String(name).trim())) {
      return res.status(400).json({ message: 'The name can only have letters and spaces.' });
    }
    if (String(name).trim().length < 3) {
      return res.status(400).json({ message: 'Please enter your full name.' });
    }
    if (/\s/.test(String(email))) {
      return res.status(400).json({ message: 'The email cannot have spaces.' });
    }
    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (!PHONE_RE.test(cleanPhone(phone))) {
      return res.status(400).json({ message: 'Please enter a valid Omani mobile number.' });
    }
    const passwordError = passwordProblem(password);
    if (passwordError) {
      return res.status(400).json({ message: passwordError });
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
      name: String(name).trim().replace(/\s+/g, ' '), // "Sara   Ali" is saved as "Sara Ali"
      email: email.toLowerCase(),
      phone: cleanPhone(phone),
      password,
      role,
    });
    try {
      await sendEmail(
        user.email,
        'Welcome to VenueGo',
        `Hello ${user.name},\n\nWelcome to VenueGo! Your account was created with this email: ${user.email}\nYou can now log in with this email and your password.\n\nIf you did not create this account, you can ignore this email.`
      );
      console.log(`Welcome email sent to ${user.email}`);
    } catch (mailError) {
      console.warn(`Welcome email could not be sent to ${user.email}: ${mailError.message}`);
    }
    return res.status(201).json({ message: 'Account created. You can log in now.', user: publicUser(user) });
  } catch (err) {
    // 11000 = MongoDB duplicate key: the same email was registered twice at the same moment
    if (err.code === 11000) {
      return res.status(409).json({ message: 'This email is already registered.' });
    }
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
    if (/\s/.test(String(email))) {
      return res.status(400).json({ message: 'The email cannot have spaces.' });
    }
    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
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

// A-M1F7: POST /api/auth/forgot-password
// Sends a 6-digit code to the email. The code is saved hashed and expires after 10 minutes.
async function forgotPassword(req, res) {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: 'Please enter your email.' });
  }
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address.' });
  }

  // The same answer is sent for every email, so nobody can find out which emails are registered
  const answer = { message: 'If this email is registered, a 6-digit code was sent to it.' };

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      console.log(`Forgot password: no account for ${email}`);
      return res.json(answer);
    }
    const code = String(crypto.randomInt(100000, 1000000));
    user.resetCodeHash = await bcrypt.hash(code, 10);
    user.resetCodeExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    try {
      await sendEmail(
        user.email,
        'Your VenueGo password reset code',
        `Hello ${user.name},\n\nYour code to reset your VenueGo password is: ${code}\nThe code expires in 10 minutes.\n\nIf you did not ask for this, you can ignore this email.`
      );
      console.log(`Reset code email sent to ${user.email}`);
    } catch (mailError) {
      // Backup for development and demos: if the email cannot be sent, the code is shown in the server terminal
      console.warn(`Email could not be sent (${mailError.message}). Reset code for ${user.email}: ${code}`);
    }
    return res.json(answer);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
}

// A-M1F7: POST /api/auth/reset-password
async function resetPassword(req, res) {
  try {
    const { email, code, password } = req.body;
    if (!email || !code || !password) {
      return res.status(400).json({ message: 'Please fill in all the fields.' });
    }
    const passwordError = passwordProblem(password);
    if (passwordError) {
      return res.status(400).json({ message: passwordError });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+resetCodeHash +resetCodeExpires +password');
    const valid =
      user &&
      user.resetCodeHash &&
      user.resetCodeExpires > new Date() &&
      (await bcrypt.compare(String(code), user.resetCodeHash));
    if (!valid) {
      return res.status(400).json({ message: 'The code is not correct or has expired.' });
    }

    // The new password cannot be the same as the old one
    if (await user.checkPassword(password)) {
      return res.status(400).json({ message: 'The new password cannot be the same as your old password.' });
    }

    user.password = password; // hashed by the model before saving
    user.resetCodeHash = undefined;
    user.resetCodeExpires = undefined;
    await user.save();
    return res.json({ message: 'Your password was changed. You can log in now.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
}

module.exports = { register, login, me, forgotPassword, resetPassword };