const express = require('express');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const router = express.Router();

const COOKIE_NAME = process.env.COOKIE_NAME || 'token';

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, error: 'Missing fields' });

    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ success: false, error: 'Email exists' });

    const user = await User.create({ name: name || email.split('@')[0], email, password });
    const token = user.generateJwt();

    res
      .cookie(COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .status(201)
      .json({ success: true, user: { id: user._id, name: user.name, email: user.email }, token });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, error: 'Missing fields' });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ success: false, error: 'Invalid credentials' });

    const match = await user.comparePassword(password);
    if (!match) return res.status(401).json({ success: false, error: 'Invalid credentials' });

    const token = user.generateJwt();

    res
      .cookie(COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .json({ success: true, user: { id: user._id, name: user.name, email: user.email }, token });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

function authMiddleware(req, res, next) {
  try {
    const token = req.cookies[COOKIE_NAME] || (req.headers.authorization || '').replace('Bearer ', '');
    if (!token) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    return next();
  } catch (e) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }
}

router.get('/me', authMiddleware, async (req, res) => {
  const user = await User.findById(req.user.id).select('name email');
  if (!user) return res.status(404).json({ success: false, error: 'Not found' });
  res.json({ success: true, user: { id: user._id, name: user.name, email: user.email } });
});

router.post('/logout', (req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  res.json({ success: true, message: 'Logged out' });
});

// Debug endpoint to see all users (remove in production)
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({}).select('name email createdAt');
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

module.exports = router;
