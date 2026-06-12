import express from 'express';
import { getAllPatients, getPatientById, updatePatientProfile } from '../controllers/patientController.js';
import { protect, restrictTo } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, restrictTo('receptionist', 'nurse', 'doctor', 'admin', 'super_admin'), getAllPatients);
router.get('/:id', protect, getPatientById);
router.put('/profile', protect, restrictTo('patient'), updatePatientProfile);

export default router;
