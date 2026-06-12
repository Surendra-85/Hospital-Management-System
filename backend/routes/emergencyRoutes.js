import express from 'express';
import { getBeds, allocateBed, releaseBed, getBedStats, dispatchAmbulance } from '../controllers/emergencyController.js';
import { protect, restrictTo } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/beds', getBeds);
router.get('/beds/stats', getBedStats);
router.patch('/beds/:bedId/allocate', restrictTo('receptionist', 'nurse', 'admin', 'super_admin'), allocateBed);
router.patch('/beds/:bedId/release', restrictTo('receptionist', 'nurse', 'admin', 'super_admin'), releaseBed);
router.post('/ambulance/dispatch', restrictTo('receptionist', 'nurse', 'admin', 'super_admin'), dispatchAmbulance);

export default router;
