import express from 'express';
import { getAllDoctors, getDoctorById, updateDoctorProfile } from '../controllers/doctorController.js';
import { protect, restrictTo } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getAllDoctors);
router.get('/:id', getDoctorById);
router.put('/profile', protect, restrictTo('doctor'), updateDoctorProfile);

export default router;
