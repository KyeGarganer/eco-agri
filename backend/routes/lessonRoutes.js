// routes/lessonRoutes.js
// Public reads for authenticated users; write operations restricted to admins.

import express from 'express';
import {
  getAllLessons,
  getLessonById,
  createLesson,
  updateLesson,
  deleteLesson,
} from '../controllers/lessonsController.js';
import { verifyToken, verifyAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Any logged-in user can view lessons
router.get('/', verifyToken, getAllLessons);
router.get('/:id', verifyToken, getLessonById);

// Only admins can create, update, or delete lessons
router.post('/', verifyToken, verifyAdmin, createLesson);
router.put('/:id', verifyToken, verifyAdmin, updateLesson);
router.delete('/:id', verifyToken, verifyAdmin, deleteLesson);

export default router;
