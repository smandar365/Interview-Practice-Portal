import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { resultAPI } from '../services/api';
import Sidebar from '../components/Sidebar';
import PerformanceGraph from '../components/PerformanceGraph';
import { BookOpen, Star, Trophy, Calendar, Eye, Code, FileText, CheckCircle2, ChevronRight } from 'lucide-react';

export const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({ totalInterviews: 0, averageScore: 0, highestScore: 0 });
  const [results, setResults] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Load basic results
        const resData = await resultAPI.getMyResults();
        setResults(resData.results || []);
        if (resData.stats) {
          setStats(resData.stats);
        }

        // Load detailed interview mock reports
        const interviewData = await resultAPI.getMyInterviews();
        setInterviews(interviewData || []);
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const getDifficultyColor = (diff) => {
    switch (diff) {
      case 'Easy': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Medium': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'Hard': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex animate-pulse flex-col md:flex-row gap-8">
          <div className="w-full md:w-64 h-48 bg-slate-800/40 rounded-2xl"></div>
          <div className="flex-1 space-y-6">
            <div className="h-10 bg-slate-800/40 rounded-xl w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="h-28 bg-slate-800/40 rounded-2xl"></div>
              <div className="h-28 bg-slate-800/40 rounded-2xl"></div>
              <div className="h-28 bg-slate-800/40 rounded-2xl"></div>
            </div>
            <div className="h-64 bg-slate-800/40 rounded-2xl"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Header banner */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Welcome back, <span className="font-semibold text-sky-400">{user?.name}</span>. Track your progress and mock reviews.
          </p>
        </div>
        <Link
          to="/categories"
          className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-sky-500 to-purple-500 hover:from-sky-600 hover:to-purple-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg transition-all"
        >
          Start New Practice
        </Link>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Sidebar Component */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Dynamic Panels */}
        <div className="flex-grow w-full space-y-8">
          {activeTab === 'overview' && (
            <>
              {/* Quick Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {/* Metric 1 */}
                <div className="glass-panel rounded-2xl p-5 border border-white/5 flex items-center gap-4">
                  <div className="rounded-xl p-3 bg-sky-500/10 text-sky-400">
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="block text-xs font-medium text-slate-400 uppercase tracking-wider">Total Attempts</span>
                    <span className="text-2xl font-extrabold text-slate-200">{stats.totalInterviews}</span>
                  </div>
                </div>

                {/* Metric 2 */}
                <div className="glass-panel rounded-2xl p-5 border border-white/5 flex items-center gap-4">
                  <div className="rounded-xl p-3 bg-amber-500/10 text-amber-400">
                    <Star className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="block text-xs font-medium text-slate-400 uppercase tracking-wider">Average Score</span>
                    <span className="text-2xl font-extrabold text-slate-200">{stats.averageScore}%</span>
                  </div>
                </div>

                {/* Metric 3 */}
                <div className="glass-panel rounded-2xl p-5 border border-white/5 flex items-center gap-4">
                  <div className="rounded-xl p-3 bg-purple-500/10 text-purple-400">
                    <Trophy className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="block text-xs font-medium text-slate-400 uppercase tracking-wider">Highest Score</span>
                    <span className="text-2xl font-extrabold text-slate-200">{stats.highestScore}%</span>
                  </div>
                </div>
              </div>

              {/* Performance Graph Panel */}
              <div className="glass-panel rounded-2xl p-6 border border-white/5">
                <h3 className="text-lg font-bold text-slate-200 mb-4">Performance Timeline</h3>
                <PerformanceGraph results={results} />
              </div>

              {/* Recent Attempts (Max 5) */}
              <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
                <div className="p-5 border-b border-white/5 flex justify-between items-center">
                  <h3 className="text-lg font-bold text-slate-200">Recent Activity</h3>
                  <button
                    onClick={() => setActiveTab('history')}
                    className="text-xs font-semibold text-sky-400 hover:underline"
                  >
                    View All
                  </button>
                </div>
                {results.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-400">
                    You haven't completed any sessions yet.
                  </div>
                ) : (
                  <div className="divide-y divide-white/5">
                    {results.slice(0, 5).map((res) => (
                      <div key={res._id} className="p-4 flex items-center justify-between text-sm hover:bg-slate-800/20 transition-all">
                        <div className="flex items-center gap-3">
                          <div className="h-2 w-2 rounded-full bg-sky-400"></div>
                          <div>
                            <span className="block font-medium text-slate-200">{res.category} Practice</span>
                            <span className="text-xs text-slate-500">{formatDate(res.date)}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-semibold text-slate-300">
                            Score: <span className="text-sky-400">{res.score}</span>/{res.totalQuestions} ({res.percentage}%)
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'interviews' && (
            <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
              <div className="p-5 border-b border-white/5">
                <h3 className="text-lg font-bold text-slate-200">Detailed Mock Interview Session Transcripts</h3>
                <p className="text-xs text-slate-400 mt-1">Review the responses you submitted during detailed mock sessions.</p>
              </div>
              {interviews.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-400">
                  No mock sessions completed yet. Select a category and choose "Mock Interview" mode to start.
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {interviews.map((mock) => (
                    <div key={mock._id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-800/10 transition-all">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-200">{mock.category} Mock Session</span>
                          <span className="rounded-full bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 text-[10px] font-semibold text-purple-300">
                            Mock
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-slate-500 mt-1">
                          <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {formatDate(mock.createdAt)}</span>
                          <span>Duration: {Math.round(mock.duration / 60)} min {mock.duration % 60} sec</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-3 sm:pt-0 border-white/5">
                        <div className="text-left sm:text-right">
                          <span className="block text-xs text-slate-500 uppercase tracking-wider">Final Score</span>
                          <span className="font-extrabold text-slate-200">
                            {mock.score}/{mock.totalQuestions} ({mock.percentage}%)
                          </span>
                        </div>
                        <Link
                          to={`/interview-report/${mock._id}`}
                          className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-white/5 bg-slate-800/40 px-4 text-xs font-semibold text-sky-400 hover:bg-slate-800 hover:border-white/10 transition-all"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Review Answers
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'history' && (
            <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
              <div className="p-5 border-b border-white/5">
                <h3 className="text-lg font-bold text-slate-200">Practice History Log</h3>
                <p className="text-xs text-slate-400 mt-1">Full record of all training and quick quiz results.</p>
              </div>
              {results.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-400">
                  No practice history logged yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-white/5 bg-slate-800/30 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        <th className="p-4">Category</th>
                        <th className="p-4">Attempt Date</th>
                        <th className="p-4">Score</th>
                        <th className="p-4">Percentage</th>
                        <th className="p-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {results.map((res) => (
                        <tr key={res._id} className="hover:bg-slate-800/10 transition-all">
                          <td className="p-4 font-semibold text-slate-200">{res.category}</td>
                          <td className="p-4 text-xs text-slate-500">{formatDate(res.date)}</td>
                          <td className="p-4 font-mono text-slate-300">
                            {res.score}/{res.totalQuestions}
                          </td>
                          <td className="p-4 font-bold text-slate-200">{res.percentage}%</td>
                          <td className="p-4">
                            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              res.percentage >= 70
                                ? 'bg-emerald-500/10 text-emerald-400'
                                : res.percentage >= 40
                                ? 'bg-amber-500/10 text-amber-400'
                                : 'bg-rose-500/10 text-rose-400'
                            }`}>
                              {res.percentage >= 70 ? 'Pass' : res.percentage >= 40 ? 'Review' : 'Retake'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
