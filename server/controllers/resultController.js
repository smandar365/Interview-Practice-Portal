import Result from '../models/Result.js';
import Interview from '../models/Interview.js';

// @desc    Create a new result
// @route   POST /api/results
// @access  Private
export const createResult = async (req, res, next) => {
  try {
    const { category, score, totalQuestions, percentage } = req.body;

    if (score === undefined || !totalQuestions || percentage === undefined || !category) {
      res.status(400);
      throw new Error('Please provide all result data');
    }

    const result = await Result.create({
      userId: req.user._id,
      category,
      score,
      totalQuestions,
      percentage,
    });

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's results and dashboard stats
// @route   GET /api/results/my-results
// @access  Private
export const getMyResults = async (req, res, next) => {
  try {
    const results = await Result.find({ userId: req.user._id }).sort({ date: -1 });

    // Calculate quick dashboard stats
    const totalInterviews = results.length;
    let averageScore = 0;
    let highestScore = 0;

    if (totalInterviews > 0) {
      const sumPercentage = results.reduce((acc, curr) => acc + curr.percentage, 0);
      averageScore = Math.round(sumPercentage / totalInterviews);
      highestScore = Math.max(...results.map((r) => r.percentage));
    }

    res.json({
      results,
      stats: {
        totalInterviews,
        averageScore,
        highestScore,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all results
// @route   GET /api/results/all
// @access  Private/Admin
export const getAllResults = async (req, res, next) => {
  try {
    const results = await Result.find({})
      .populate('userId', 'name email')
      .sort({ date: -1 });
    res.json(results);
  } catch (error) {
    next(error);
  }
};

// @desc    Save detailed mock interview session
// @route   POST /api/results/interview
// @access  Private
export const saveInterviewSession = async (req, res, next) => {
  try {
    const { category, questions, duration, score, totalQuestions, percentage } = req.body;

    if (!category || !questions || !duration || score === undefined || !totalQuestions || percentage === undefined) {
      res.status(400);
      throw new Error('Please provide all interview session data');
    }

    // Save the detailed session
    const interview = await Interview.create({
      userId: req.user._id,
      category,
      questions,
      duration,
      score,
      totalQuestions,
      percentage,
    });

    // Also auto-save to high-level results for dashboard tracking
    await Result.create({
      userId: req.user._id,
      category: `${category} Mock`,
      score,
      totalQuestions,
      percentage,
    });

    res.status(201).json(interview);
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's detailed interview sessions list
// @route   GET /api/results/my-interviews
// @access  Private
export const getMyInterviews = async (req, res, next) => {
  try {
    const interviews = await Interview.find({ userId: req.user._id })
      .sort({ createdAt: -1 });
    res.json(interviews);
  } catch (error) {
    next(error);
  }
};

// @desc    Get specific detailed interview session by ID for review
// @route   GET /api/results/interview/:id
// @access  Private
export const getInterviewById = async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      res.status(404);
      throw new Error('Interview session not found');
    }

    // Secure check: only allow creator or admin to view
    if (interview.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to view this interview report');
    }

    res.json(interview);
  } catch (error) {
    next(error);
  }
};
