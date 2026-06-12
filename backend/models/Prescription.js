import mongoose from 'mongoose';
import { createModel } from '../config/db.js';

const PrescriptionSchema = new mongoose.Schema({
  appointmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment',
  },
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
  diagnosis: {
    type: String,
    required: true,
  },
  notes: {
    type: String,
    default: '',
  },
  medicines: [
    {
      name: { type: String, required: true },
      dosage: { type: String, required: true }, // e.g. "1-0-1"
      frequency: { type: String, required: true }, // e.g. "After Meals"
      duration: { type: String, required: true }, // e.g. "5 Days"
    }
  ]
}, {
  timestamps: true
});

const PrescriptionMongoose = mongoose.model('Prescription', PrescriptionSchema);
export default createModel('Prescription', PrescriptionMongoose);
