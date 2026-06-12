import mongoose from 'mongoose';
import { createModel } from '../config/db.js';

const NotificationSchema = new mongoose.Schema({
  userId: {
    type: String, // Can be user ObjectId, or 'all', or 'staff'
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  read: {
    type: Boolean,
    default: false,
  },
  type: {
    type: String,
    enum: ['info', 'warning', 'emergency'],
    default: 'info',
  }
}, {
  timestamps: true
});

const NotificationMongoose = mongoose.model('Notification', NotificationSchema);
export default createModel('Notification', NotificationMongoose);
