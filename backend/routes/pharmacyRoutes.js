import express from 'express';
import { getMedicines, addMedicine, updateMedicineStock, getInventoryStats } from '../controllers/pharmacyController.js';
import { protect, restrictTo } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getMedicines);
router.get('/stats', restrictTo('pharmacist', 'admin', 'super_admin'), getInventoryStats);
router.post('/', restrictTo('pharmacist', 'admin', 'super_admin'), addMedicine);
router.patch('/:id/stock', restrictTo('pharmacist', 'admin', 'super_admin'), updateMedicineStock);

export default router;
