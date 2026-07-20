import express from 'express';
import {
  getQuestions,
  getRandomQuestions,
  getQuestionById,
  createQuestion,
  updateQuestion,
  deleteQuestion,
} from '../controllers/questionController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// User routes
router.get('/', protect, getQuestions);
router.get('/random', protect, getRandomQuestions);
router.get('/:id', protect, getQuestionById);

// Admin routes
router.post('/', protect, admin, createQuestion);
router.put('/:id', protect, admin, updateQuestion);
router.delete('/:id', protect, admin, deleteQuestion);

export default router;
