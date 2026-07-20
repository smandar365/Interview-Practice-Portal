import React, { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { resultAPI } from '../services/api';
import { Award, Clock, ArrowLeft, CheckCircle, XCircle, AlertTriangle, Eye, RefreshCw, ClipboardList, Info } from 'lucide-react';

export const Result = () => {
  const { id } = useParams(); // Mock Interview report ID (if applicable)
  const location = useLocation(); // For state passed from Quick Practice mode
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadReport = async () => {
      if (id) {
        // Fetch detailed mock report from backend
        try {
          setLoading(true);
          const mockData = await resultAPI.getInterviewById(id);
          setData({
            isMock: true,
            category: mockData.category,
            score: mockData.score,
            totalQuestions: mockData.totalQuestions,
            percentage: mockData.percentage,
            duration: mockData.duration,
            questions: mockData.questions.map((q) => ({
              questionText: q.questionText,
              correctAnswer: q.correctAnswer,
              userAnswer: q.userAnswer,
              isCorrect: q.isCorrect,
            })),
          });
        } catch (err) {
          console.error(err);
          setError('Failed to fetch detailed report. Make sure you are authorized to view it.');
        } finally {
          setLoading(false);
        }
      } else if (location.state) {
        // Load data from router state (Quick Practice)
        const { category, score, totalQuestions, percentage, questions, answers, gradedResponses } = location.state;
        setData({
          isMock: false,
          category,
          score,
          totalQuestions,
          percentage,
          duration: null,
          questions: questions.map((q, idx) => ({
            questionText: q.question,
            correctAnswer: q.answer,
            userAnswer: answers[q._id] || '',
            isCorrect: q.category === 'Coding' 
              ? (location.state.codingPassed && location.state.codingPassed[idx]) || false 
              : gradedResponses[idx] === true,
          })),
        });
        setLoading(false);
      } else {
        setError('No report results found.');
        setLoading(false);
      }
    };

    loadReport();
  }, [id, location]);

  const formatTimer = (seconds) => {
    if (!seconds) return 'N/A';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[#0b0f19]">
        <div className="text-center space-y-4">
          <div className="relative w-14 h-14 mx-auto">
            <div className="absolute inset-0 rounded-full border-t-2 border-r-2 border-purple-400 animate-spin"></div>
            <div className="absolute inset-1.5 rounded-full border-b-2 border-l-2 border-sky-500 animate-spin"></div>
          </div>
          <p className="text-sm font-semibold text-slate-400">Compiling your performance report...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 mb-4">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-200">No Report Available</h2>
        <p className="text-sm text-slate-400 mt-2">{error || 'Please complete a practice session first.'}</p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 px-5 py-2.5 text-xs font-bold text-slate-300 transition-all"
        >
          <ArrowLeft className="h-4 w-4" /> Go to Dashboard
        </Link>
      </div>
    );
  }

  const passed = data.percentage >= 70;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Back Button */}
      <div className="mb-6">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-200 transition-all"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
      </div>

      {/* Main Score summary card */}
      <div className={`glass-panel rounded-3xl border border-white/5 p-6 md:p-8 text-center relative overflow-hidden mb-10 shadow-2xl`}>
        {/* Glow color based on pass/fail */}
        <div className={`absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r ${passed ? 'from-emerald-500 to-teal-400' : 'from-amber-500 to-orange-400'}`}></div>

        <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-800/80 border border-white/5 text-slate-200 mb-4">
          <Award className={`h-8 w-8 ${passed ? 'text-emerald-400' : 'text-amber-400'}`} />
        </div>

        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight">
          {data.isMock ? `${data.category} Mock Interview Report` : `${data.category} Practice Summary`}
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          {data.isMock ? 'Formally evaluated and graded mock exam' : 'Self-graded concept revision card'}
        </p>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-2xl mx-auto mt-8 border-t border-white/5 pt-8">
          <div>
            <span className="block text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Score Grade</span>
            <span className="block text-2xl font-extrabold text-slate-200 mt-1 font-mono">
              {data.score} <span className="text-sm font-medium text-slate-500">/ {data.totalQuestions}</span>
            </span>
          </div>
          <div>
            <span className="block text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Percentage</span>
            <span className={`block text-2xl font-extrabold mt-1 font-mono ${passed ? 'text-emerald-400' : 'text-amber-400'}`}>
              {data.percentage}%
            </span>
          </div>
          <div>
            <span className="block text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Time Taken</span>
            <span className="block text-2xl font-extrabold text-slate-200 mt-1 font-mono">
              {data.duration ? formatTimer(data.duration) : 'Practice'}
            </span>
          </div>
          <div>
            <span className="block text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Verdict</span>
            <span className={`block text-2xl font-extrabold mt-1 uppercase ${passed ? 'text-emerald-400' : 'text-amber-400'}`}>
              {passed ? 'Passed' : 'Review'}
            </span>
          </div>
        </div>

        {/* CTA buttons */}
        <div className="mt-8 flex justify-center gap-4">
          <Link
            to="/categories"
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-purple-500 hover:from-sky-600 hover:to-purple-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg transition-all"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Retake Practice
          </Link>
        </div>
      </div>

      {/* Answer review heading */}
      <div className="flex items-center gap-2 mb-6">
        <ClipboardList className="h-5 w-5 text-sky-400" />
        <h2 className="text-lg font-bold text-slate-100">Question-by-Question Breakdown</h2>
      </div>

      {/* Accordion list */}
      <div className="space-y-6">
        {data.questions.map((q, idx) => (
          <div key={idx} className="glass-panel rounded-2xl border border-white/5 p-6 space-y-4">
            <div className="flex justify-between items-start gap-4">
              <div className="flex items-start gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-800/80 border border-slate-700/50 text-xs font-bold text-slate-400">
                  {idx + 1}
                </span>
                <span className="text-sm font-semibold text-slate-200 leading-relaxed">
                  {q.questionText}
                </span>
              </div>
              <span className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                q.isCorrect
                  ? 'bg-emerald-500/10 text-emerald-400'
                  : 'bg-rose-500/10 text-rose-400'
              }`}>
                {q.isCorrect ? <CheckCircle className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                {q.isCorrect ? 'Correct' : 'Incorrect'}
              </span>
            </div>

            {/* Answer details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-white/5 pt-4 text-xs">
              {/* User Answer */}
              <div className="space-y-1.5 p-3 rounded-xl bg-slate-900/30 border border-white/5">
                <span className="font-semibold text-slate-400 uppercase tracking-widest block text-[9px]">Your Submitted Answer:</span>
                <p className="text-slate-300 leading-relaxed font-mono whitespace-pre-line text-xs">
                  {q.userAnswer ? q.userAnswer.trim() : <span className="italic text-slate-500">No response submitted.</span>}
                </p>
              </div>

              {/* Correct Answer */}
              <div className="space-y-1.5 p-3 rounded-xl bg-slate-900/30 border border-white/5">
                <span className="font-semibold text-sky-400 uppercase tracking-widest block text-[9px]">Correct Answer Guide / Code:</span>
                <p className="text-slate-300 leading-relaxed font-mono whitespace-pre-line text-xs">
                  {q.correctAnswer}
                </p>
              </div>
            </div>

            {/* Simple AI/Evaluation Feedback */}
            {data.isMock && (
              <div className="flex items-start gap-2 rounded-xl bg-sky-500/5 p-3 text-[11px] text-sky-300 border border-sky-500/10">
                <Info className="h-4 w-4 shrink-0 mt-0.5 text-sky-400" />
                <p className="leading-relaxed">
                  {q.isCorrect 
                    ? 'Evaluation successful: The response covers key industry definitions, concepts, or passes code compilation test constraints.'
                    : 'Recommendation: Structure your response to mention core system terms (e.g. key keywords, libraries, logic structures). Read the guide answer key on the right side.'}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Result;
