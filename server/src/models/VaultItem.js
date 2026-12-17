import mongoose from 'mongoose';

const vaultItemSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, maxlength: 120 },
  username: { type: String, default: '', maxlength: 500 },
  url: { type: String, default: '', maxlength: 2000 },
  notes: { type: String, default: '', maxlength: 10000 },
  ciphertext: { type: String, required: true },
  iv: { type: String, required: true },
  authTag: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model('VaultItem', vaultItemSchema);
