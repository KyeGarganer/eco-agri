// routes/scoreRoutes.js
// Users submit answers and view their own scores; admins view everyone's scores.

import express from 'express';
import {
  submitScore,
  getMyScores,
  getAllScores,
} from '../controllers/scoresController.js';
import { verifyToken, verifyAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/submit', verifyToken, submitScore);             // User: submit quiz
router.get('/my', verifyToken, getMyScores);                  // User: my scores
router.get('/all', verifyToken, verifyAdmin, getAllScores);   // Admin: all scores

export default router;
