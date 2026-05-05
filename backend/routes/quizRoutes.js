// routes/quizRoutes.js
// Users can fetch quizzes; only admins can manage them.

import express from 'express';
import {
  getQuizzesByLesson,
  getAllQuizzes,
  createQuiz,
  updateQuiz,
  deleteQuiz,
} from '../controllers/quizzesController.js';
import { verifyToken, verifyAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// User and admin: read quizzes
router.get('/', verifyToken, verifyAdmin, getAllQuizzes);          // Admin: all quizzes
router.get('/lesson/:lesson_id', verifyToken, getQuizzesByLesson); // Users: by lesson

// Admin only: manage quizzes
router.post('/', verifyToken, verifyAdmin, createQuiz);
router.put('/:id', verifyToken, verifyAdmin, updateQuiz);
router.delete('/:id', verifyToken, verifyAdmin, deleteQuiz);

export default router;
