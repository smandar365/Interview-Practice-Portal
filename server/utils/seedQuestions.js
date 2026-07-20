import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Question from '../models/Question.js';

dotenv.config();

const questions = [
  // HR Questions
  {
    category: 'HR',
    difficulty: 'Easy',
    company: 'General',
    question: 'Tell me about yourself.',
    answer: 'A solid answer should cover: 1) Your professional background (experience/education), 2) Key achievements or projects, and 3) Why you are excited about this specific opportunity. Keep it structured and under 2 minutes.',
  },
  {
    category: 'HR',
    difficulty: 'Medium',
    company: 'Google',
    question: 'What is your greatest professional achievement and how did you accomplish it?',
    answer: 'Describe a specific challenge, the actions you took, and the quantifiable results (e.g., improved load time by 30%, increased sales by 15%). Use the STAR method: Situation, Task, Action, Result.',
  },
  {
    category: 'HR',
    difficulty: 'Medium',
    company: 'Amazon',
    question: 'Describe a time you had a conflict with a co-worker or manager. How did you resolve it?',
    answer: 'Focus on your communication, empathy, and professional compromise. Explain how you put the project goals first, listened to their perspective, and arrived at a mutually beneficial solution.',
  },
  {
    category: 'HR',
    difficulty: 'Easy',
    company: 'Microsoft',
    question: 'Where do you see yourself in five years?',
    answer: 'Show ambition and alignment with the company. Frame your answer around mastering your role, expanding your technical or leadership skills, and contributing to long-term projects within the organization.',
  },

  // Technical - Java
  {
    category: 'Technical',
    difficulty: 'Easy',
    company: 'TCS',
    question: 'What is JVM (Java Virtual Machine) and why is it important?',
    answer: 'The JVM is the engine that drives Java code. It converts Java bytecode into machine language. It provides the write-once-run-anywhere (WORA) capability by abstracts physical hardware. It also handles automatic memory allocation and garbage collection.',
  },
  {
    category: 'Technical',
    difficulty: 'Medium',
    company: 'Infosys',
    question: 'Explain the difference between Method Overloading and Method Overriding in Java.',
    answer: 'Method Overloading happens in the same class and is compile-time polymorphism (same name, different arguments). Method Overriding happens in subclass and is run-time polymorphism (same name, same arguments, subclass modifies behavior of parent class).',
  },

  // Technical - Python
  {
    category: 'Technical',
    difficulty: 'Easy',
    company: 'Accenture',
    question: 'What is the main difference between List and Tuple in Python?',
    answer: 'Lists are mutable (can be changed after creation, syntax: `[1, 2]`), while Tuples are immutable (cannot be changed, syntax: `(1, 2)`). Tuples are faster, consume less memory, and can be used as dictionary keys.',
  },
  {
    category: 'Technical',
    difficulty: 'Medium',
    company: 'General',
    question: 'Explain Python List Comprehension and give a quick example.',
    answer: 'List comprehension offers a shorter syntax when you want to create a new list based on values of an existing list. Example: `squares = [x**2 for x in range(10) if x % 2 == 0]` returns a list of squares of even numbers.',
  },

  // Technical - DBMS
  {
    category: 'Technical',
    difficulty: 'Medium',
    company: 'Infosys',
    question: 'Explain Database Normalization and its types.',
    answer: 'Normalization is the process of organizing data in a database to avoid redundancy and dependency. The common types are 1NF (atomic values, no repeating groups), 2NF (in 1NF + no partial dependency), and 3NF (in 2NF + no transitive dependency).',
  },

  // Technical - OS
  {
    category: 'Technical',
    difficulty: 'Hard',
    company: 'Microsoft',
    question: 'What is a Deadlock in an Operating System? What are the 4 necessary conditions for it?',
    answer: 'A deadlock is a situation where a set of processes are blocked because each process is holding a resource and waiting for another resource held by some other process. The 4 conditions are: 1) Mutual Exclusion, 2) Hold and Wait, 3) No Preemption, and 4) Circular Wait.',
  },

  // Aptitude Questions
  {
    category: 'Aptitude',
    difficulty: 'Easy',
    company: 'General',
    question: 'A train 120m long passes a telegraph post in 6 seconds. Find the speed of the train in km/h.',
    answer: 'Speed = Distance / Time = 120m / 6s = 20 m/s. To convert to km/h: 20 * (18 / 5) = 72 km/h.',
  },
  {
    category: 'Aptitude',
    difficulty: 'Medium',
    company: 'General',
    question: 'If 5 men can build a wall in 12 days, how many men are required to build it in 10 days?',
    answer: 'Work = Men * Days = Constant. Therefore, M1 * D1 = M2 * D2. So, 5 * 12 = M2 * 10 => 60 = 10 * M2 => M2 = 6 men.',
  },

  // Coding Questions
  {
    category: 'Coding',
    difficulty: 'Easy',
    company: 'General',
    question: 'Reverse a String: Write a function `reverseString(str)` that takes a string and returns it reversed.',
    answer: 'function reverseString(str) {\n  return str.split("").reverse().join("");\n}',
    codeTemplate: 'function reverseString(str) {\n  // Write your code here\n  \n}',
    testCases: [
      { input: '"hello"', expected: '"olleh"' },
      { input: '"world"', expected: '"dlrow"' },
      { input: '"coding"', expected: '"gnidoc"' },
    ],
  },
  {
    category: 'Coding',
    difficulty: 'Easy',
    company: 'Google',
    question: 'Find Maximum in Array: Write a function `findMax(arr)` that returns the largest number in the array.',
    answer: 'function findMax(arr) {\n  return Math.max(...arr);\n}',
    codeTemplate: 'function findMax(arr) {\n  // Write your code here\n  \n}',
    testCases: [
      { input: '[1, 5, 3, 9, 2]', expected: '9' },
      { input: '[-1, -5, -3]', expected: '-1' },
      { input: '[10, 10, 10]', expected: '10' },
    ],
  },
  {
    category: 'Coding',
    difficulty: 'Medium',
    company: 'Amazon',
    question: 'Check for Palindrome: Write a function `isPalindrome(str)` that checks if a string is a palindrome. Ignore spacing, case, and non-alphanumeric characters.',
    answer: 'function isPalindrome(str) {\n  const clean = str.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();\n  return clean === clean.split("").reverse().join("");\n}',
    codeTemplate: 'function isPalindrome(str) {\n  // Write your code here\n  \n}',
    testCases: [
      { input: '"racecar"', expected: 'true' },
      { input: '"hello"', expected: 'false' },
      { input: '"A man, a plan, a canal. Panama"', expected: 'true' },
    ],
  },
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing questions
    await Question.deleteMany({});
    console.log('Cleared existing questions...');

    // Insert new questions
    await Question.insertMany(questions);
    console.log(`Successfully seeded ${questions.length} questions!`);

    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error during seeding:', error);
    process.exit(1);
  }
};

seedDB();
