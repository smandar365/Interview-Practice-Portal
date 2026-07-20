import Question from '../models/Question.js';

// @desc    Get all questions (with optional filters)
// @route   GET /api/questions
// @access  Private
export const getQuestions = async (req, res, next) => {
  try {
    const { category, difficulty, company } = req.query;
    const query = {};

    if (category) query.category = category;
    if (difficulty) query.difficulty = difficulty;
    if (company) query.company = { $regex: company, $options: 'i' };

    const questions = await Question.find(query);
    res.json(questions);
  } catch (error) {
    next(error);
  }
};

// @desc    Get random questions for interview / practice
// @route   GET /api/questions/random
// @access  Private
export const getRandomQuestions = async (req, res, next) => {
  try {
    const { category, limit = 5 } = req.query;
    const match = {};

    if (category) {
      match.category = category;
    }

    const count = parseInt(limit);

    // MongoDB aggregate query with $sample to retrieve random documents
    const questions = await Question.aggregate([
      { $match: match },
      { $sample: { size: count } },
    ]);

    res.json(questions);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single question by ID
// @route   GET /api/questions/:id
// @access  Private
export const getQuestionById = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);

    if (!question) {
      res.status(404);
      throw new Error('Question not found');
    }

    res.json(question);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a question
// @route   POST /api/questions
// @access  Private/Admin
export const createQuestion = async (req, res, next) => {
  try {
    const { category, difficulty, question, answer, company, codeTemplate, testCases } = req.body;

    if (!category || !difficulty || !question || !answer) {
      res.status(400);
      throw new Error('Please fill in all required fields');
    }

    const newQuestion = await Question.create({
      category,
      difficulty,
      question,
      answer,
      company: company || 'General',
      codeTemplate: codeTemplate || '',
      testCases: testCases || [],
    });

    res.status(201).json(newQuestion);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a question
// @route   PUT /api/questions/:id
// @access  Private/Admin
export const updateQuestion = async (req, res, next) => {
  try {
    const { category, difficulty, question, answer, company, codeTemplate, testCases } = req.body;

    const existingQuestion = await Question.findById(req.params.id);

    if (!existingQuestion) {
      res.status(404);
      throw new Error('Question not found');
    }

    existingQuestion.category = category || existingQuestion.category;
    existingQuestion.difficulty = difficulty || existingQuestion.difficulty;
    existingQuestion.question = question || existingQuestion.question;
    existingQuestion.answer = answer || existingQuestion.answer;
    existingQuestion.company = company || existingQuestion.company;
    existingQuestion.codeTemplate = codeTemplate !== undefined ? codeTemplate : existingQuestion.codeTemplate;
    existingQuestion.testCases = testCases || existingQuestion.testCases;

    const updatedQuestion = await existingQuestion.save();
    res.json(updatedQuestion);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a question
// @route   DELETE /api/questions/:id
// @access  Private/Admin
export const deleteQuestion = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);

    if (!question) {
      res.status(404);
      throw new Error('Question not found');
    }

    await question.deleteOne();
    res.json({ message: 'Question removed successfully' });
  } catch (error) {
    next(error);
  }
};
