import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  kdfSalt: { type: String, required: true } // Public salt; never the master password or key.
}, { timestamps: true });

export default mongoose.model('User', userSchema);
