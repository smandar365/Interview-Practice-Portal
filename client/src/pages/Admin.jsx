import React, { useState, useEffect } from 'react';
import { questionAPI, userAPI, resultAPI } from '../services/api';
import { Database, UserMinus, Plus, Trash2, Edit3, ShieldAlert, Users, ClipboardList, CheckCircle, Search, RefreshCw, X } from 'lucide-react';

export const Admin = () => {
  const [activeTab, setActiveTab] = useState('questions');
  
  // Data lists
  const [questions, setQuestions] = useState([]);
  const [users, setUsers] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search & Filter
  const [qSearch, setQSearch] = useState('');
  const [qCategoryFilter, setQCategoryFilter] = useState('All');

  // Modal / Form state for Add/Edit Question
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null); // Null for new question, ID for editing
  const [formFields, setFormFields] = useState({
    category: 'HR',
    difficulty: 'Medium',
    question: '',
    answer: '',
    company: 'General',
    codeTemplate: '',
    testCases: [{ input: '', expected: '' }],
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      if (activeTab === 'questions') {
        const qData = await questionAPI.getAll();
        setQuestions(qData || []);
      } else if (activeTab === 'users') {
        const uData = await userAPI.getAll();
        setUsers(uData || []);
      } else if (activeTab === 'results') {
        const rData = await resultAPI.getAll();
        setResults(rData || []);
      }
    } catch (err) {
      console.error(err);
      setError('Access denied or server communication failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  // Handle Input Changes in modal
  const handleFieldChange = (key, val) => {
    setFormFields({ ...formFields, [key]: val });
  };

  // Test case array handlers
  const handleTestCaseChange = (index, key, val) => {
    const updated = [...formFields.testCases];
    updated[index][key] = val;
    setFormFields({ ...formFields, testCases: updated });
  };

  const addTestCase = () => {
    setFormFields({
      ...formFields,
      testCases: [...formFields.testCases, { input: '', expected: '' }],
    });
  };

  const removeTestCase = (index) => {
    const updated = formFields.testCases.filter((_, idx) => idx !== index);
    setFormFields({ ...formFields, testCases: updated });
  };

  // Open modal for creating new question
  const openCreateModal = () => {
    setEditId(null);
    setFormFields({
      category: 'HR',
      difficulty: 'Medium',
      question: '',
      answer: '',
      company: 'General',
      codeTemplate: '',
      testCases: [{ input: '', expected: '' }],
    });
    setShowModal(true);
  };

  // Open modal for editing question
  const openEditModal = (q) => {
    setEditId(q._id);
    setFormFields({
      category: q.category,
      difficulty: q.difficulty,
      question: q.question,
      answer: q.answer,
      company: q.company || 'General',
      codeTemplate: q.codeTemplate || '',
      testCases: q.testCases && q.testCases.length > 0 ? q.testCases : [{ input: '', expected: '' }],
    });
    setShowModal(true);
  };

  // Submit Question create / update
  const handleQuestionSubmit = async (e) => {
    e.preventDefault();
    try {
      // Filter out empty test cases for coding, or clear them for non-coding
      const cleanFields = { ...formFields };
      if (cleanFields.category !== 'Coding') {
        cleanFields.codeTemplate = '';
        cleanFields.testCases = [];
      } else {
        cleanFields.testCases = cleanFields.testCases.filter(t => t.input && t.expected);
      }

      if (editId) {
        await questionAPI.update(editId, cleanFields);
        alert('Question updated successfully!');
      } else {
        await questionAPI.create(cleanFields);
        alert('Question created successfully!');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Failed to save question. Fill in all required fields.');
    }
  };

  // Delete Question
  const handleQuestionDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      try {
        await questionAPI.delete(id);
        fetchData();
      } catch (err) {
        console.error(err);
        alert('Failed to delete question.');
      }
    }
  };

  // Delete User
  const handleUserDelete = async (id) => {
    if (window.confirm('Are you sure you want to remove this user account?')) {
      try {
        await userAPI.delete(id);
        fetchData();
      } catch (err) {
        console.error(err);
        alert(err.response?.data?.message || 'Failed to delete user.');
      }
    }
  };

  // Filtered Questions list
  const filteredQuestions = questions.filter((q) => {
    const matchesSearch = q.question.toLowerCase().includes(qSearch.toLowerCase()) || 
                          (q.company && q.company.toLowerCase().includes(qSearch.toLowerCase()));
    const matchesCat = qCategoryFilter === 'All' || q.category === qCategoryFilter;
    return matchesSearch && matchesCat;
  });

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8 border-b border-white/5 pb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
            <Database className="h-8 w-8 text-purple-400" />
            Admin Panel
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Database repository, user permissions, and scores log tracking.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5 mb-8 gap-6 text-sm">
        <button
          onClick={() => setActiveTab('questions')}
          className={`pb-3 font-semibold transition-all border-b-2 ${
            activeTab === 'questions' ? 'border-purple-400 text-purple-300' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Manage Questions ({questions.length})
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 font-semibold transition-all border-b-2 ${
            activeTab === 'users' ? 'border-purple-400 text-purple-300' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          View Registered Users
        </button>
        <button
          onClick={() => setActiveTab('results')}
          className={`pb-3 font-semibold transition-all border-b-2 ${
            activeTab === 'results' ? 'border-purple-400 text-purple-300' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Scores Scoreboard
        </button>
      </div>

      {/* Error State */}
      {error && (
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-400">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading Skeletons */}
      {loading ? (
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-slate-800/40 rounded-xl w-full"></div>
          <div className="h-48 bg-slate-800/40 rounded-2xl w-full"></div>
        </div>
      ) : (
        <>
          {/* TAB 1: Questions */}
          {activeTab === 'questions' && (
            <div className="space-y-6">
              {/* Toolbar */}
              <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-[#1e293b]/20 p-4 rounded-2xl border border-white/5">
                <div className="flex flex-1 gap-3 w-full">
                  {/* Search */}
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 h-4.5 w-4.5 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Search questions or company..."
                      value={qSearch}
                      onChange={(e) => setQSearch(e.target.value)}
                      className="w-full rounded-xl border border-white/5 bg-slate-900/60 py-2.5 pl-10 pr-4 text-xs text-slate-200 focus:border-purple-500/50 focus:outline-none transition-all"
                    />
                  </div>

                  {/* Category Filter */}
                  <select
                    value={qCategoryFilter}
                    onChange={(e) => setQCategoryFilter(e.target.value)}
                    className="rounded-xl border border-white/5 bg-slate-900/60 px-3 text-xs text-slate-300 focus:outline-none focus:border-purple-500/50"
                  >
                    <option value="All">All Categories</option>
                    <option value="HR">HR</option>
                    <option value="Technical">Technical</option>
                    <option value="Coding">Coding</option>
                    <option value="Aptitude">Aptitude</option>
                  </select>
                </div>

                <button
                  onClick={openCreateModal}
                  className="w-full sm:w-auto flex items-center justify-center gap-1.5 rounded-xl bg-purple-500 hover:bg-purple-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg transition-all"
                >
                  <Plus className="h-4.5 w-4.5" />
                  Add Question
                </button>
              </div>

              {/* Questions table */}
              <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
                {filteredQuestions.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-400">
                    No questions match the filters. Click "Add Question" to start.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/5 bg-slate-800/30 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                          <th className="p-4">Category</th>
                          <th className="p-4">Prompt Description</th>
                          <th className="p-4">Difficulty</th>
                          <th className="p-4">Company</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {filteredQuestions.map((q) => (
                          <tr key={q._id} className="hover:bg-slate-800/10 transition-all">
                            <td className="p-4">
                              <span className="font-bold text-slate-200">{q.category}</span>
                            </td>
                            <td className="p-4 max-w-sm truncate text-slate-300">
                              {q.question}
                            </td>
                            <td className="p-4">
                              <span className={`inline-block rounded-full px-2 py-0.5 font-semibold text-[10px] ${
                                q.difficulty === 'Easy'
                                  ? 'bg-emerald-500/10 text-emerald-400'
                                  : q.difficulty === 'Medium'
                                  ? 'bg-amber-500/10 text-amber-400'
                                  : 'bg-rose-500/10 text-rose-400'
                              }`}>
                                {q.difficulty}
                              </span>
                            </td>
                            <td className="p-4 text-slate-400">{q.company || 'General'}</td>
                            <td className="p-4 text-right">
                              <div className="flex justify-end gap-2">
                                <button
                                  onClick={() => openEditModal(q)}
                                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/5 bg-slate-800/40 text-sky-400 hover:bg-slate-800"
                                  title="Edit"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => handleQuestionDelete(q._id)}
                                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/5 bg-slate-800/40 text-rose-400 hover:bg-slate-800"
                                  title="Delete"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: Users */}
          {activeTab === 'users' && (
            <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
              <div className="p-5 border-b border-white/5">
                <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2">
                  <Users className="h-5 w-5 text-sky-400" />
                  Registered System Accounts
                </h3>
              </div>
              {users.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-400">
                  No accounts found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-white/5 bg-slate-800/30 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                        <th className="p-4">Name</th>
                        <th className="p-4">Email</th>
                        <th className="p-4">Role</th>
                        <th className="p-4">Date Joined</th>
                        <th className="p-4 text-right">Access Control</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {users.map((u) => (
                        <tr key={u._id} className="hover:bg-slate-800/10 transition-all">
                          <td className="p-4 font-bold text-slate-200">{u.name}</td>
                          <td className="p-4 text-slate-300">{u.email}</td>
                          <td className="p-4">
                            <span className={`inline-block rounded-full px-2 py-0.5 font-bold uppercase text-[9px] ${
                              u.role === 'admin' ? 'bg-purple-500/15 text-purple-300' : 'bg-slate-800 text-slate-400'
                            }`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="p-4 text-slate-500">{formatDate(u.createdAt)}</td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => handleUserDelete(u._id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-white/5 bg-slate-800/40 text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/20 px-3 py-1.5 hover:text-rose-300 transition-all"
                            >
                              <UserMinus className="h-3.5 w-3.5" /> Remove Account
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Results scoreboard */}
          {activeTab === 'results' && (
            <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
              <div className="p-5 border-b border-white/5 flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2">
                  <ClipboardList className="h-5 w-5 text-amber-400" />
                  Performance scoreboard log
                </h3>
                <button
                  onClick={fetchData}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/5 bg-slate-800/40 text-slate-400 hover:text-slate-200"
                  title="Reload"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
              </div>
              {results.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-400">
                  No practice submissions registered yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-white/5 bg-slate-800/30 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                        <th className="p-4">User</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Score</th>
                        <th className="p-4">Percentage</th>
                        <th className="p-4">Submit Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {results.map((res) => (
                        <tr key={res._id} className="hover:bg-slate-800/10 transition-all">
                          <td className="p-4">
                            <div>
                              <span className="block font-bold text-slate-200">{res.userId?.name || 'Unknown User'}</span>
                              <span className="text-[10px] text-slate-500">{res.userId?.email}</span>
                            </div>
                          </td>
                          <td className="p-4 font-semibold text-slate-300">{res.category}</td>
                          <td className="p-4 font-mono text-slate-400">
                            {res.score}/{res.totalQuestions}
                          </td>
                          <td className={`p-4 font-bold ${res.percentage >= 70 ? 'text-emerald-400' : 'text-amber-400'}`}>
                            {res.percentage}%
                          </td>
                          <td className="p-4 text-slate-500">{formatDate(res.date)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* QUESTION CREATE/EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-2xl rounded-2xl border border-white/10 p-6 shadow-2xl max-h-[90vh] overflow-y-auto animate-fadeIn">
            {/* Modal header */}
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
              <h2 className="text-lg font-bold text-slate-100">
                {editId ? 'Modify Question details' : 'Add New Question'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/5 bg-slate-800/40 text-slate-400 hover:text-slate-200"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleQuestionSubmit} className="space-y-5 text-slate-300">
              {/* Category & Difficulty */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Category</label>
                  <select
                    value={formFields.category}
                    onChange={(e) => handleFieldChange('category', e.target.value)}
                    className="w-full rounded-xl border border-white/5 bg-slate-900 py-3 px-3 text-xs text-slate-200 focus:outline-none focus:border-purple-500/50"
                  >
                    <option value="HR">HR</option>
                    <option value="Technical">Technical</option>
                    <option value="Coding">Coding</option>
                    <option value="Aptitude">Aptitude</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Difficulty</label>
                  <select
                    value={formFields.difficulty}
                    onChange={(e) => handleFieldChange('difficulty', e.target.value)}
                    className="w-full rounded-xl border border-white/5 bg-slate-900 py-3 px-3 text-xs text-slate-200 focus:outline-none focus:border-purple-500/50"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              {/* Company & Source */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Target Company / Tag</label>
                <input
                  type="text"
                  value={formFields.company}
                  onChange={(e) => handleFieldChange('company', e.target.value)}
                  placeholder="e.g. Google, Microsoft, General"
                  className="w-full rounded-xl border border-white/5 bg-slate-900 py-3 px-4 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-purple-500/50"
                />
              </div>

              {/* Question Text */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Question prompt / Description</label>
                <textarea
                  value={formFields.question}
                  onChange={(e) => handleFieldChange('question', e.target.value)}
                  placeholder="Write the question prompt details here..."
                  className="w-full rounded-xl border border-white/5 bg-slate-900 py-3 px-4 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-purple-500/50 min-h-[80px]"
                  required
                />
              </div>

              {/* Coding Specific Options */}
              {formFields.category === 'Coding' && (
                <>
                  {/* Code Template */}
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Starter Code Template</label>
                    <textarea
                      value={formFields.codeTemplate}
                      onChange={(e) => handleFieldChange('codeTemplate', e.target.value)}
                      placeholder="e.g. function solution() { // write logic }"
                      className="w-full rounded-xl border border-white/5 bg-slate-900 py-3 px-4 font-mono text-xs text-emerald-400 placeholder-slate-600 focus:outline-none focus:border-purple-500/50 min-h-[100px]"
                    />
                  </div>

                  {/* Test Cases */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Unit Test Cases</label>
                      <button
                        type="button"
                        onClick={addTestCase}
                        className="text-xs font-semibold text-purple-400 hover:underline"
                      >
                        + Add Test Case
                      </button>
                    </div>

                    {formFields.testCases.map((tc, idx) => (
                      <div key={idx} className="flex gap-3 items-center border border-white/5 p-3 rounded-xl bg-slate-950">
                        <div className="flex-1">
                          <input
                            type="text"
                            placeholder="Input arguments (e.g. 'hello')"
                            value={tc.input}
                            onChange={(e) => handleTestCaseChange(idx, 'input', e.target.value)}
                            className="w-full bg-transparent border-b border-white/10 text-xs py-1.5 focus:outline-none focus:border-purple-500"
                          />
                        </div>
                        <div className="flex-1">
                          <input
                            type="text"
                            placeholder="Expected output (e.g. 'olleh')"
                            value={tc.expected}
                            onChange={(e) => handleTestCaseChange(idx, 'expected', e.target.value)}
                            className="w-full bg-transparent border-b border-white/10 text-xs py-1.5 focus:outline-none focus:border-purple-500"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => removeTestCase(idx)}
                          className="text-rose-400 hover:text-rose-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* Solution / Correct Answer */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  {formFields.category === 'Coding' ? 'Ideal Code Solution' : 'Answer Guide Key'}
                </label>
                <textarea
                  value={formFields.answer}
                  onChange={(e) => handleFieldChange('answer', e.target.value)}
                  placeholder={
                    formFields.category === 'Coding'
                      ? 'Write the ideal JavaScript function logic code...'
                      : 'Outline the main concepts, bullet points, and phrases that grade this question correct...'
                  }
                  className="w-full rounded-xl border border-white/5 bg-slate-900 py-3 px-4 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-purple-500/50 min-h-[100px]"
                  required
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 border-t border-white/5 pt-4 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-white/5 bg-slate-800/40 hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-purple-500 hover:bg-purple-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg transition-all"
                >
                  {editId ? 'Save Changes' : 'Create Question'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
