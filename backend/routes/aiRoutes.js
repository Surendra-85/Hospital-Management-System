import express from 'express';
import { symptomCheck, analyzeMedicalReport, healthRiskAnalysis } from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/symptom-check', symptomCheck); // Public for landing page evaluation
router.post('/analyze-report', protect, analyzeMedicalReport);
router.post('/health-risk', protect, healthRiskAnalysis);

export default router;
