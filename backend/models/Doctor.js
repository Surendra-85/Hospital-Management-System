import mongoose from 'mongoose';
import { createModel } from '../config/db.js';

const DoctorSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  specialty: {
    type: String,
    required: true,
  },
  qualification: {
    type: String,
    required: true,
  },
  experience: {
    type: Number,
    required: true,
  },
  fee: {
    type: Number,
    required: true,
  },
  roomNumber: {
    type: String,
    required: true,
  },
  department: {
    type: String,
    required: true,
  },
  ratings: {
    type: Number,
    default: 4.8,
  },
  availability: {
    type: [String],
    default: ['09:00 AM - 11:00 AM', '11:00 AM - 01:00 PM', '02:00 PM - 04:00 PM', '04:00 PM - 06:00 PM'],
  }
}, {
  timestamps: true
});

const DoctorMongoose = mongoose.model('Doctor', DoctorSchema);
export default createModel('Doctor', DoctorMongoose);
