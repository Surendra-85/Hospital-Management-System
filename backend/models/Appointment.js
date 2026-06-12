import mongoose from 'mongoose';
import { createModel } from '../config/db.js';

const AppointmentSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  patientName: {
    type: String,
    required: true,
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  doctorName: {
    type: String,
    required: true,
  },
  department: {
    type: String,
    required: true,
  },
  date: {
    type: String,
    required: true,
  },
  timeSlot: {
    type: String,
    required: true,
  },
  symptoms: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled', 'rescheduled'],
    default: 'pending',
  },
  consultationType: {
    type: String,
    enum: ['in-person', 'video'],
    default: 'in-person',
  },
  roomId: {
    type: String,
    default: '',
  }
}, {
  timestamps: true
});

const AppointmentMongoose = mongoose.model('Appointment', AppointmentSchema);
export default createModel('Appointment', AppointmentMongoose);
