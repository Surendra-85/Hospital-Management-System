import mongoose from 'mongoose';
import { createModel } from '../config/db.js';

const LabReportSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  patientName: {
    type: String,
    required: true,
  },
  testName: {
    type: String,
    required: true, // e.g. "Complete Blood Count", "Lipid Profile"
  },
  sampleStatus: {
    type: String,
    enum: ['Collected', 'Processing', 'Completed'],
    default: 'Collected',
  },
  resultSummary: {
    type: String,
    default: '',
  },
  results: [
    {
      parameter: { type: String, required: true }, // e.g. "Hemoglobin"
      value: { type: String, required: true }, // e.g. "14.2 g/dL"
      referenceRange: { type: String, required: true } // e.g. "12.0 - 16.0 g/dL"
    }
  ],
  technicianId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  technicianName: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['pending', 'completed'],
    default: 'pending',
  }
}, {
  timestamps: true
});

const LabReportMongoose = mongoose.model('LabReport', LabReportSchema);
export default createModel('LabReport', LabReportMongoose);
