import mongoose from 'mongoose';
import { createModel } from '../config/db.js';

const BedSchema = new mongoose.Schema({
  bedNumber: {
    type: String,
    required: true,
    unique: true,
  },
  type: {
    type: String,
    enum: ['ICU', 'General', 'Private', 'Emergency'],
    required: true,
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'maintenance'],
    default: 'available',
  },
  allocatedPatientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  allocatedPatientName: {
    type: String,
    default: '',
  },
  ward: {
    type: String,
    required: true, // e.g. "Ward A", "ICU Ward", "Trauma Unit"
  }
}, {
  timestamps: true
});

const BedMongoose = mongoose.model('Bed', BedSchema);
export default createModel('Bed', BedMongoose);
