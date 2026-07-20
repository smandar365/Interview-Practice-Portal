import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { questionAPI, resultAPI } from '../services/api';
import { ArrowLeft, ArrowRight, Play, CheckCircle, XCircle, Clock, AlertTriangle, Eye, Award, Code, Check, Terminal } from 'lucide-react';

export const Interview = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Query settings
  const category = searchParams.get('category') || 'HR';
  const mode = searchParams.get('mode') || 'practice'; // 'practice' or 'mock'
  const limit = parseInt(searchParams.get('limit') || '5');
  const topic = searchParams.get('topic') || '';

  // State variables
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // Stores user answers: { questionId: answerText }
  const [showAnswer, setShowAnswer] = useState(false); // Quick practice toggler
  const [gradedResponses, setGradedResponses] = useState({}); // Quick practice self-eval: { index: true/false }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Coding specific states
  const [codeOutputs, setCodeOutputs] = useState([]); // Array of unit test results
  const [runStatus, setRunStatus] = useState(''); // 'success', 'error', or ''

  // Timer states (Mock Mode)
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef(null);
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        let qList = [];
        if (category === 'Technical') {
          // If technical, fetch by category and filter by topic client-side if needed, or query parameter
          qList = await questionAPI.getAll({ category, company: topic !== 'All' ? topic : '' });
        } else {
          qList = await questionAPI.getAll({ category });
        }

        // Shuffle and limit client-side for variety
        const shuffled = [...qList].sort(() => 0.5 - Math.random());
        const selectedQuestions = shuffled.slice(0, limit);

        if (selectedQuestions.length === 0) {
          setError('No questions found for this configuration. Please add questions in the Admin panel!');
        } else {
          setQuestions(selectedQuestions);

          // Populate default templates for Coding questions
          const initialAnswers = {};
          selectedQuestions.forEach((q) => {
            if (q.category === 'Coding') {
              initialAnswers[q._id] = q.codeTemplate || 'function solution() {\n  // Write code\n}';
            } else {
              initialAnswers[q._id] = '';
            }
          });
          setAnswers(initialAnswers);

          // Initialize timer if Mock mode
          if (mode === 'mock') {
            setTimeLeft(selectedQuestions.length * 120); // 2 minutes per question
          }
        }
      } catch (err) {
        console.error(err);
        setError('Failed to fetch questions. Make sure server is connected.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [category, limit, topic, mode]);

  // Handle Mock countdown timer
  useEffect(() => {
    if (mode === 'mock' && timeLeft > 0 && !loading && questions.length > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleSubmitMock(); // Auto submit when time runs out
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timeLeft, mode, loading, questions]);

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleAnswerChange = (text) => {
    setAnswers({
      ...answers,
      [questions[currentIndex]._id]: text,
    });
  };

  // Evaluate Subjective Questions (Matches user keywords with answers)
  const evaluateSubjectiveScore = (userAns, correctAns) => {
    if (!userAns || userAns.trim().length < 15) return false;
    
    // Convert to lowercase and strip punctuation
    const cleanUser = userAns.toLowerCase().replace(/[^\w\s]/g, '');
    const cleanCorrect = correctAns.toLowerCase().replace(/[^\w\s]/g, '');

    // Common stop words to exclude
    const stopWords = new Set(['the', 'is', 'are', 'a', 'an', 'and', 'or', 'in', 'on', 'at', 'to', 'for', 'of', 'it', 'this', 'that', 'they', 'with', 'from', 'should', 'would', 'could']);
    
    // Extract key words from correct answer
    const keywords = cleanCorrect
      .split(/\s+/)
      .filter((w) => w.length > 3 && !stopWords.has(w));
    
    // Find matching keywords in user answer
    const matches = keywords.filter((word) => cleanUser.includes(word));

    // If matching density is sufficient (e.g. at least 3 keywords matched or 35% of keywords)
    const matchRatio = matches.length / Math.max(keywords.length, 1);
    return matches.length >= 3 || matchRatio >= 0.25;
  };

  // Run user code (Coding sandbox compilation)
  const runCodingTests = () => {
    const currentQ = questions[currentIndex];
    const userCode = answers[currentQ._id];
    setRunStatus('');
    setCodeOutputs([]);

    if (!userCode.trim()) {
      setRunStatus('error');
      setCodeOutputs([{ passed: false, message: 'Code is empty' }]);
      return;
    }

    try {
      // 1. Find the function name dynamically using regex (e.g. function reverseString(str))
      const funcMatch = userCode.match(/function\s+(\w+)\s*\(/);
      if (!funcMatch) {
        throw new Error("Could not find a valid JavaScript function declaration (e.g. 'function functionName()')");
      }
      const functionName = funcMatch[1];

      // 2. Evaluate/compile the user's code definition in a sandbox context
      // eslint-disable-next-line no-eval
      const evalCode = `
        ${userCode}
        ;
        (${functionName});
      `;
      // eslint-disable-next-line no-eval
      const userFunc = eval(evalCode);

      if (typeof userFunc !== 'function') {
        throw new Error(`${functionName} is not successfully defined as a function.`);
      }

      // 3. Run individual test cases
      const testResults = [];
      let allPassed = true;

      currentQ.testCases.forEach((tc, idx) => {
        try {
          // Parse input arguments (handles strings, arrays, numbers)
          // eslint-disable-next-line no-eval
          const args = eval(`[${tc.input}]`);
          const result = userFunc(...args);
          
          // Format expected result into matching structure
          // eslint-disable-next-line no-eval
          const expectedVal = eval(`(${tc.expected})`);

          const isMatch = JSON.stringify(result) === JSON.stringify(expectedVal);
          
          if (!isMatch) allPassed = false;

          testResults.push({
            passed: isMatch,
            message: `Test Case ${idx + 1}: ${functionName}(${tc.input}) => Got: ${JSON.stringify(result)}, Expected: ${JSON.stringify(expectedVal)}`,
          });
        } catch (tcErr) {
          allPassed = false;
          testResults.push({
            passed: false,
            message: `Test Case ${idx + 1} failed: ${tcErr.message}`,
          });
        }
      });

      setCodeOutputs(testResults);
      setRunStatus(allPassed ? 'success' : 'error');
    } catch (err) {
      setRunStatus('error');
      setCodeOutputs([{ passed: false, message: `Syntax/Execution Error: ${err.message}` }]);
    }
  };

  // Submit Mock interview session
  const handleSubmitMock = async () => {
    if (timerRef.current) clearInterval(timerRef.current);

    setLoading(true);
    try {
      const duration = Math.round((Date.now() - startTimeRef.current) / 1000);

      // Structure questions history with evaluations
      let calculatedScore = 0;
      const gradedQuestions = questions.map((q) => {
        const userAns = answers[q._id] || '';
        let isCorrect = false;

        if (q.category === 'Coding') {
          // Run code tests silently to score
          try {
            const funcMatch = userAns.match(/function\s+(\w+)\s*\(/);
            if (funcMatch) {
              const functionName = funcMatch[1];
              // eslint-disable-next-line no-eval
              const userFunc = eval(`${userAns}; (${functionName});`);
              let passedAll = true;

              q.testCases.forEach((tc) => {
                // eslint-disable-next-line no-eval
                const args = eval(`[${tc.input}]`);
                // eslint-disable-next-line no-eval
                const expectedVal = eval(`(${tc.expected})`);
                const result = userFunc(...args);
                if (JSON.stringify(result) !== JSON.stringify(expectedVal)) {
                  passedAll = false;
                }
              });
              isCorrect = passedAll;
            }
          } catch (e) {
            isCorrect = false;
          }
        } else {
          // Keyword evaluation
          isCorrect = evaluateSubjectiveScore(userAns, q.answer);
        }

        if (isCorrect) calculatedScore++;

        return {
          questionId: q._id,
          questionText: q.question,
          correctAnswer: q.answer,
          userAnswer: userAns,
          isCorrect,
        };
      });

      const totalQuestions = questions.length;
      const percentage = Math.round((calculatedScore / totalQuestions) * 100);

      // Save full interview session log
      const response = await resultAPI.saveInterview({
        category,
        questions: gradedQuestions,
        duration,
        score: calculatedScore,
        totalQuestions,
        percentage,
      });

      navigate(`/interview-report/${response._id}`);
    } catch (err) {
      console.error(err);
      setError('Failed to submit results. Try again.');
      setLoading(false);
    }
  };

  // Submit Practice mode session (Self-Graded / declarations)
  const handleSubmitPractice = async () => {
    setLoading(true);
    try {
      // In practice mode, users self-grade subjective, and we grade coding
      let calculatedScore = 0;

      questions.forEach((q, idx) => {
        if (q.category === 'Coding') {
          const userAns = answers[q._id] || '';
          try {
            const funcMatch = userAns.match(/function\s+(\w+)\s*\(/);
            if (funcMatch) {
              const functionName = funcMatch[1];
              // eslint-disable-next-line no-eval
              const userFunc = eval(`${userAns}; (${functionName});`);
              let passedAll = true;

              q.testCases.forEach((tc) => {
                // eslint-disable-next-line no-eval
                const args = eval(`[${tc.input}]`);
                // eslint-disable-next-line no-eval
                const expectedVal = eval(`(${tc.expected})`);
                if (JSON.stringify(userFunc(...args)) !== JSON.stringify(expectedVal)) {
                  passedAll = false;
                }
              });
              if (passedAll) calculatedScore++;
            }
          } catch (e) {
            // failed compilation
          }
        } else {
          // Self graded
          if (gradedResponses[idx] === true) {
            calculatedScore++;
          }
        }
      });

      const totalQuestions = questions.length;
      const percentage = Math.round((calculatedScore / totalQuestions) * 100);

      // Save high-level score to database
      await resultAPI.create({
        category,
        score: calculatedScore,
        totalQuestions,
        percentage,
      });

      // Navigate to standard success results summary page (we can pass score info via state)
      navigate('/practice-result', {
        state: {
          category,
          score: calculatedScore,
          totalQuestions,
          percentage,
          gradedResponses,
          questions,
          answers,
        },
      });
    } catch (err) {
      console.error(err);
      setError('Failed to save score.');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[#0b0f19]">
        <div className="text-center space-y-4">
          <div className="relative w-14 h-14 mx-auto">
            <div className="absolute inset-0 rounded-full border-t-2 border-r-2 border-sky-400 animate-spin"></div>
            <div className="absolute inset-1.5 rounded-full border-b-2 border-l-2 border-purple-500 animate-spin animation-delay-150"></div>
          </div>
          <p className="text-sm font-semibold text-slate-400">Loading your questions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 mb-4">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-200">Session Error</h2>
        <p className="text-sm text-slate-400 mt-2">{error}</p>
        <button
          onClick={() => navigate('/categories')}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 px-5 py-2.5 text-xs font-bold text-slate-300 transition-all"
        >
          <ArrowLeft className="h-4 w-4" /> Return to Categories
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const isCodingCategory = currentQuestion.category === 'Coding';

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Top bar header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/5 pb-5 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to exit? Your progress in this session will be lost.')) {
                navigate('/categories');
              }
            }}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/5 bg-slate-800/40 text-slate-400 hover:text-slate-200"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-100">{category} Session</h1>
            <p className="text-xs text-slate-400">
              Question <span className="font-bold text-sky-400">{currentIndex + 1}</span> of {questions.length}
            </p>
          </div>
        </div>

        {/* Timers & submits */}
        <div className="flex items-center gap-4">
          {mode === 'mock' ? (
            <div className="flex items-center gap-2 rounded-xl bg-purple-500/10 border border-purple-500/20 px-4 py-2 font-bold text-sm text-purple-300 glow-purple pulse-timer">
              <Clock className="h-4 w-4 text-purple-400" />
              <span>Time Left: {formatTimer(timeLeft)}</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 rounded-xl bg-sky-500/10 border border-sky-400/20 px-3.5 py-1.5 font-semibold text-xs text-sky-300">
              <Award className="h-4 w-4 text-sky-400" />
              <span>Self Study Mode</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Question Details */}
        <div className={`space-y-6 ${isCodingCategory ? 'lg:col-span-5' : 'lg:col-span-12'}`}>
          <div className="glass-panel rounded-2xl border border-white/5 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                currentQuestion.difficulty === 'Easy'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : currentQuestion.difficulty === 'Medium'
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
              }`}>
                {currentQuestion.difficulty}
              </span>
              <span className="text-xs text-slate-500">Company: {currentQuestion.company}</span>
            </div>

            <div className="text-slate-200 font-medium text-base sm:text-lg leading-relaxed whitespace-pre-line">
              {currentQuestion.question}
            </div>
          </div>

          {/* Practice Mode Self-Evaluation checkboxes */}
          {mode === 'practice' && !isCodingCategory && (
            <div className="glass-panel rounded-2xl border border-white/5 p-6 space-y-4 animate-fadeIn">
              <div className="flex justify-between items-center">
                <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Reference Answer Check
                </span>
                <button
                  onClick={() => setShowAnswer(!showAnswer)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:underline"
                >
                  <Eye className="h-3.5 w-3.5" />
                  {showAnswer ? 'Hide answer' : 'Reveal ideal answer'}
                </button>
              </div>

              {showAnswer && (
                <div className="rounded-xl bg-slate-900/50 border border-white/5 p-4 text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {currentQuestion.answer}
                </div>
              )}

              {/* Self Grading Buttons */}
              <div className="border-t border-white/5 pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-xs text-slate-400">Did you answer this question correctly?</span>
                <div className="flex gap-3 w-full sm:w-auto">
                  <button
                    onClick={() => setGradedResponses({ ...gradedResponses, [currentIndex]: false })}
                    className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 rounded-xl border py-2.5 px-4 text-xs font-bold transition-all ${
                      gradedResponses[currentIndex] === false
                        ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                        : 'border-white/5 hover:bg-slate-800/30 text-slate-400'
                    }`}
                  >
                    <XCircle className="h-4 w-4" /> Incorrect
                  </button>
                  <button
                    onClick={() => setGradedResponses({ ...gradedResponses, [currentIndex]: true })}
                    className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 rounded-xl border py-2.5 px-4 text-xs font-bold transition-all ${
                      gradedResponses[currentIndex] === true
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : 'border-white/5 hover:bg-slate-800/30 text-slate-400'
                    }`}
                  >
                    <CheckCircle className="h-4 w-4" /> Correct
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Answer Sandbox (Textarea / Code editor) */}
        <div className={`flex flex-col gap-6 ${isCodingCategory ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
          <div className="glass-panel rounded-2xl border border-white/5 p-6 flex-grow flex flex-col justify-between min-h-[350px]">
            <div className="w-full flex-grow flex flex-col">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                {isCodingCategory ? 'JavaScript Code Editor' : 'Type Your Answer Response'}
              </label>

              {isCodingCategory ? (
                <textarea
                  value={answers[currentQuestion._id] || ''}
                  onChange={(e) => handleAnswerChange(e.target.value)}
                  className="w-full flex-grow rounded-xl border border-white/5 bg-slate-900/80 p-4 font-mono text-sm text-emerald-400 focus:border-sky-500/50 focus:outline-none resize-none min-h-[300px] code-editor"
                  spellCheck="false"
                />
              ) : (
                <textarea
                  value={answers[currentQuestion._id] || ''}
                  onChange={(e) => handleAnswerChange(e.target.value)}
                  placeholder={
                    mode === 'mock'
                      ? 'Type your detailed response answer here. Try to cover key concepts and keep your answer structured...'
                      : 'Draft your explanation response here, then hit the reveal answer button below to self-evaluate...'
                  }
                  className="w-full flex-grow rounded-xl border border-white/5 bg-slate-900/40 p-4 text-sm text-slate-200 placeholder-slate-500 focus:border-sky-500/50 focus:bg-slate-900/30 focus:outline-none resize-none min-h-[220px]"
                />
              )}
            </div>

            {/* Test Runner panel for coding */}
            {isCodingCategory && (
              <div className="mt-4 pt-4 border-t border-white/5">
                <div className="flex justify-between items-center mb-3">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    <Terminal className="h-3.5 w-3.5 text-slate-400" />
                    Console Results
                  </span>
                  <div className="flex gap-2">
                    {mode === 'practice' && (
                      <button
                        onClick={() => setShowAnswer(!showAnswer)}
                        className="rounded-xl border border-white/5 bg-slate-800/40 hover:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-300 transition-all"
                      >
                        {showAnswer ? 'Hide Solution' : 'Unlock Solution'}
                      </button>
                    )}
                    <button
                      onClick={runCodingTests}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 text-xs font-bold text-emerald-400 hover:bg-emerald-500/20 transition-all glow-cyan"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" /> Run Code
                    </button>
                  </div>
                </div>

                {/* Show solution inline if clicked */}
                {showAnswer && (
                  <div className="mb-4 rounded-xl bg-slate-900 border border-white/5 p-4 text-xs font-mono text-slate-300 leading-relaxed whitespace-pre">
                    <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-1.5 font-sans">// Ideal Code Solution:</div>
                    {currentQuestion.answer}
                  </div>
                )}

                {/* Code outputs console */}
                {codeOutputs.length > 0 && (
                  <div className="rounded-xl border border-white/5 bg-[#080d16] p-3 text-xs space-y-1.5 max-h-36 overflow-y-auto">
                    {codeOutputs.map((out, idx) => (
                      <div key={idx} className="flex items-start gap-2 leading-relaxed">
                        {out.passed ? (
                          <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                        )}
                        <span className={out.passed ? 'text-slate-300' : 'text-rose-300'}>
                          {out.message}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Next / Prev Nav buttons footer */}
      <div className="mt-8 flex justify-between items-center gap-4">
        <button
          onClick={() => {
            setCurrentIndex(currentIndex - 1);
            setShowAnswer(false);
            setCodeOutputs([]);
          }}
          disabled={currentIndex === 0}
          className="flex items-center gap-1.5 rounded-xl border border-white/5 bg-slate-800/40 hover:bg-slate-800 px-4 py-2.5 text-xs font-bold text-slate-400 hover:text-slate-200 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ArrowLeft className="h-4 w-4" /> Previous
        </button>

        {currentIndex < questions.length - 1 ? (
          <button
            onClick={() => {
              setCurrentIndex(currentIndex + 1);
              setShowAnswer(false);
              setCodeOutputs([]);
            }}
            className="flex items-center gap-1.5 rounded-xl bg-slate-800/60 border border-white/5 hover:bg-slate-800 px-4.5 py-2.5 text-xs font-bold text-sky-400 transition-all"
          >
            Next Question <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            onClick={mode === 'mock' ? handleSubmitMock : handleSubmitPractice}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-purple-500 hover:from-sky-600 hover:to-purple-600 px-6 py-2.5 text-xs font-extrabold text-white shadow-lg transition-all glow-cyan"
          >
            Submit Practice Session
          </button>
        )}
      </div>
    </div>
  );
};

export default Interview;
