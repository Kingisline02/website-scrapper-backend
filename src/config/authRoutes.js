import express, { Router } from 'express';
import { register, login } from './authController.js';
const router = express.Router();
// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', register);
// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', login);
export default router;
//# sourceMappingURL=authRoutes.js.map