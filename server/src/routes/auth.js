import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomBytes } from 'node:crypto';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function issueToken(user) {
  return jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '12h' });
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name?.trim() || !emailPattern.test(email || '') || typeof password !== 'string' || password.length < 10) {
      return res.status(400).json({ message: 'Name, valid email, and a password of at least 10 characters are required.' });
    }
    if (await User.exists({ email: email.toLowerCase().trim() })) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    const user = await User.create({
      name: name.trim(), email: email.toLowerCase().trim(),
      passwordHash: await bcrypt.hash(password, 12),
      kdfSalt: randomBytes(16).toString('base64')
    });
    return res.status(201).json({ token: issueToken(user), user: { id: user._id, name: user.name, email: user.email, kdfSalt: user.kdfSalt } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Email already registered.' });
    return res.status(500).json({ message: 'Could not create account.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const email = String(req.body?.email || '').toLowerCase().trim();
    const password = req.body?.password;
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || typeof password !== 'string' || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }
    return res.json({ token: issueToken(user), user: { id: user._id, name: user.name, email: user.email, kdfSalt: user.kdfSalt } });
  } catch {
    return res.status(500).json({ message: 'Could not log in.' });
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: { id: req.user._id, name: req.user.name, email: req.user.email, kdfSalt: req.user.kdfSalt } });
});

export default router;
