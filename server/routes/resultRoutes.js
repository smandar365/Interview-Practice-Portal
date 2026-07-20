import express from 'express';
import {
  createResult,
  getMyResults,
  getAllResults,
  saveInterviewSession,
  getMyInterviews,
  getInterviewById,
} from '../controllers/resultController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// General user results routes
router.post('/', protect, createResult);
router.get('/my-results', protect, getMyResults);
router.post('/interview', protect, saveInterviewSession);
router.get('/my-interviews', protect, getMyInterviews);
router.get('/interview/:id', protect, getInterviewById);

// Admin-only results routes
router.get('/all', protect, admin, getAllResults);

export default router;
