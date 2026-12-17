import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { randomBytes, pbkdf2Sync, createCipheriv } from 'node:crypto';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import VaultItem from '../models/VaultItem.js';

const DEMO_EMAIL = 'demo@example.com';
const DEMO_ACCOUNT_PASSWORD = 'Demo@12345';
const DEMO_MASTER_PASSWORD = 'Vault@12345';
const ITERATIONS = 600000;

function encryptRecord(record, key) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(record), 'utf8'), cipher.final()]);
  return { ciphertext: ciphertext.toString('base64'), iv: iv.toString('base64'), authTag: cipher.getAuthTag().toString('base64') };
}

try {
  await connectDB();
  let user = await User.findOne({ email: DEMO_EMAIL });
  if (!user) {
    const kdfSalt = randomBytes(16).toString('base64');
    user = await User.create({
      name: 'Demo User', email: DEMO_EMAIL,
      passwordHash: await bcrypt.hash(DEMO_ACCOUNT_PASSWORD, 12), kdfSalt
    });
  } else {
    user.passwordHash = await bcrypt.hash(DEMO_ACCOUNT_PASSWORD, 12);
    await user.save();
  }

  await VaultItem.deleteMany({ user: user._id });
  const key = pbkdf2Sync(DEMO_MASTER_PASSWORD, Buffer.from(user.kdfSalt, 'base64'), ITERATIONS, 32, 'sha256');
  const samples = [
    { title: 'GitHub', username: 'demo-developer', password: 'ChangeThis-GitHub-123!', url: 'https://github.com', notes: 'Demo record — replace this password.' },
    { title: 'Gmail', username: 'demo@example.com', password: 'ChangeThis-Mail-456!', url: 'https://mail.google.com', notes: 'Demo record — replace this password.' },
    { title: 'Personal Website', username: 'demo@example.com', password: 'ChangeThis-Web-789!', url: 'https://example.com', notes: 'Demo record — replace this password.' }
  ];
  for (const sample of samples) {
    const encrypted = encryptRecord(sample, key);
    await VaultItem.create({
      user: user._id, title: sample.title, username: sample.username,
      url: sample.url, notes: '', ...encrypted
    });
  }
  console.log('Seed complete.');
  console.log(`Email: ${DEMO_EMAIL}`);
  console.log(`Account password: ${DEMO_ACCOUNT_PASSWORD}`);
  console.log(`Master password: ${DEMO_MASTER_PASSWORD}`);
} catch (error) {
  console.error('Seed failed:', error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
