import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { createModel } from '../config/db.js';

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['super_admin', 'admin', 'doctor', 'receptionist', 'nurse', 'patient', 'lab_technician', 'pharmacist'],
    default: 'patient',
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active',
  },
  profileImage: {
    type: String,
    default: '',
  },
  is2faEnabled: {
    type: Boolean,
    default: false,
  },
  twoFactorSecret: {
    type: String,
    default: '',
  }
}, {
  timestamps: true
});

// Middleware to hash passwords before saving (only when using real MongoDB)
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Instance method to compare password
UserSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const UserMongoose = mongoose.model('User', UserSchema);
export default createModel('User', UserMongoose);
