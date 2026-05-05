// routes/authRoutes.js
// Maps HTTP endpoints to auth controller functions.

import express from 'express';
import { register, login, logout } from '../controllers/authController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', register);       // POST /api/auth/register
router.post('/login', login);             // POST /api/auth/login
router.post('/logout', verifyToken, logout); // POST /api/auth/logout (protected)

export default router;
