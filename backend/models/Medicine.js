import mongoose from 'mongoose';
import { createModel } from '../config/db.js';

const MedicineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  genericName: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true, // e.g. "Antibiotics", "Analgesics", "Cardiovascular"
  },
  stock: {
    type: Number,
    required: true,
    default: 0,
  },
  unitPrice: {
    type: Number,
    required: true,
  },
  supplier: {
    type: String,
    default: 'Global Pharma Corp',
  },
  expiryDate: {
    type: String,
    required: true, // ISO or YYYY-MM-DD
  },
  shelfLocation: {
    type: String,
    default: 'A-1',
  }
}, {
  timestamps: true
});

const MedicineMongoose = mongoose.model('Medicine', MedicineSchema);
export default createModel('Medicine', MedicineMongoose);
