import mongoose from 'mongoose';
import { createModel } from '../config/db.js';

const MedicalRecordSchema = new mongoose.Schema({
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
  recordType: {
    type: String,
    enum: ['Consultation', 'Lab Result', 'Discharge Summary', 'Immunization', 'Other'],
    default: 'Consultation',
  },
  description: {
    type: String,
    required: true,
  },
  vitals: {
    bloodPressure: { type: String, default: '' },
    temperature: { type: String, default: '' },
    heartRate: { type: String, default: '' },
    weight: { type: String, default: '' }
  },
  attachmentUrl: {
    type: String,
    default: '',
  }
}, {
  timestamps: true
});

const MedicalRecordMongoose = mongoose.model('MedicalRecord', MedicalRecordSchema);
export default createModel('MedicalRecord', MedicalRecordMongoose);
