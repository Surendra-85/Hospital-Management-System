import express from 'express';
import { getLabReports, createLabReport, updateLabReportResult } from '../controllers/labController.js';
import { protect, restrictTo } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getLabReports);
router.post('/', restrictTo('lab_technician', 'admin', 'super_admin'), createLabReport);
router.patch('/:id/result', restrictTo('lab_technician', 'admin', 'super_admin'), updateLabReportResult);

export default router;
