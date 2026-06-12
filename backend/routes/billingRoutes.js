import express from 'express';
import { generateBill, getBills, getBillById, payBill } from '../controllers/billingController.js';
import { protect, restrictTo } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', restrictTo('receptionist', 'admin', 'super_admin'), generateBill);
router.get('/', getBills);
router.get('/:id', getBillById);
router.patch('/:id/pay', payBill);

export default router;
