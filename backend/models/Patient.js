import mongoose from 'mongoose';
import { createModel } from '../config/db.js';

const PatientSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  dateOfBirth: {
    type: String,
    required: true,
  },
  gender: {
    type: String,
    required: true,
  },
  bloodGroup: {
    type: String,
    required: true,
  },
  allergies: {
    type: [String],
    default: [],
  },
  address: {
    type: String,
    default: '',
  },
  emergencyContact: {
    name: { type: String, default: '' },
    phone: { type: String, default: '' },
    relation: { type: String, default: '' }
  }
}, {
  timestamps: true
});

const PatientMongoose = mongoose.model('Patient', PatientSchema);
export default createModel('Patient', PatientMongoose);
