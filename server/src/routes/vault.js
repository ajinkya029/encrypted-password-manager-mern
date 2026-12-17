import { Router } from 'express';
import mongoose from 'mongoose';
import VaultItem from '../models/VaultItem.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

function validEncryptedBody(body) {
  return body && typeof body.title === 'string' && body.title.trim().length > 0 &&
    body.title.length <= 120 &&
    ['username', 'url', 'notes', 'ciphertext', 'iv', 'authTag'].every(k => typeof body[k] === 'string') &&
    body.username.length <= 500 && body.url.length <= 2000 && body.notes.length <= 10000 &&
    body.ciphertext.length <= 30000 && body.iv.length <= 100 && body.authTag.length <= 100;
}

router.get('/', async (req, res) => {
  const items = await VaultItem.find({ user: req.user._id }).sort({ updatedAt: -1 }).lean();
  res.json({ items });
});

router.post('/', async (req, res) => {
  if (!validEncryptedBody(req.body)) return res.status(400).json({ message: 'Invalid encrypted vault item.' });
  const item = await VaultItem.create({ ...req.body, title: req.body.title.trim(), user: req.user._id });
  res.status(201).json({ item });
});

router.put('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Item not found.' });
  if (!validEncryptedBody(req.body)) return res.status(400).json({ message: 'Invalid encrypted vault item.' });
  const item = await VaultItem.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { ...req.body, title: req.body.title.trim() }, { new: true, runValidators: true }
  );
  if (!item) return res.status(404).json({ message: 'Item not found.' });
  res.json({ item });
});

router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Item not found.' });
  const item = await VaultItem.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!item) return res.status(404).json({ message: 'Item not found.' });
  res.json({ message: 'Vault item deleted.' });
});

export default router;
