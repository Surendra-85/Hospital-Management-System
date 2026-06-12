import express from 'express';
import { bookAppointment, getAppointments, updateAppointmentStatus, rescheduleAppointment } from '../controllers/appointmentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', bookAppointment);
router.get('/', getAppointments);
router.patch('/:id/status', updateAppointmentStatus);
router.patch('/:id/reschedule', rescheduleAppointment);

export default router;
