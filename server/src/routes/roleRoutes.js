const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { User } = require('../models/User');

// A-M1F4: each route can be opened only by its own role.
// The real pages (venues, owner dashboard, admin reports) are built in Course Project 2.
const router = express.Router();

// Customer only
router.get('/customer/home', protect, authorize('customer'), (req, res) => {
  res.json({ message: `Welcome ${req.user.name}. Here you will search and book venues.` });
});

// Venue Owner only
router.get('/owner/dashboard', protect, authorize('owner'), (req, res) => {
  res.json({ message: `Welcome ${req.user.name}. Here you will manage your venues.` });
});

// Admin only: number of accounts per role
router.get('/admin/dashboard', protect, authorize('admin'), async (req, res) => {
  const [customers, owners] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'owner' }),
  ]);
  res.json({ message: `Welcome ${req.user.name}.`, customers, owners });
});

module.exports = router;
