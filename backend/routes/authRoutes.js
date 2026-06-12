import express from 'express';
import { register, login, getMe, toggle2FA, verify2FA } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/verify-2fa', verify2FA);
router.post('/toggle-2fa', protect, toggle2FA);
router.get('/me', protect, getMe);

export default router;
