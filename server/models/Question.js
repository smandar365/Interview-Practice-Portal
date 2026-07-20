import mongoose from 'mongoose';

const testCaseSchema = new mongoose.Schema({
  input: {
    type: String,
    required: true,
  },
  expected: {
    type: String,
    required: true,
  },
});

const questionSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: [true, 'Please specify a category'],
      enum: ['HR', 'Technical', 'Aptitude', 'Coding'],
    },
    difficulty: {
      type: String,
      required: [true, 'Please specify difficulty level'],
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    question: {
      type: String,
      required: [true, 'Please add a question prompt or description'],
    },
    answer: {
      type: String,
      required: [true, 'Please add the answer guide or solution code'],
    },
    company: {
      type: String,
      default: 'General',
    },
    // Used for Coding questions
    codeTemplate: {
      type: String,
      default: '',
    },
    testCases: [testCaseSchema],
  },
  {
    timestamps: true,
  }
);

const Question = mongoose.model('Question', questionSchema);
export default Question;
