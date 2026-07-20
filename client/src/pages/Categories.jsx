import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Code, Brain, Binary, ArrowRight, PlayCircle, ClipboardList, Settings, Sparkles } from 'lucide-react';

export const Categories = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [selectedMode, setSelectedMode] = useState('practice'); // 'practice' or 'mock'
  const [questionCount, setQuestionCount] = useState(5);

  const categories = [
    {
      id: 'HR',
      name: 'HR Interview',
      desc: 'Polish behavioral and communication skills. Practice questions about background, team conflicts, and long-term career goals.',
      icon: MessageSquare,
      color: 'from-blue-500/10 to-cyan-500/10 text-sky-400 border-blue-500/10 hover:border-blue-500/30',
      glow: 'shadow-blue-500/5',
      topics: [],
    },
    {
      id: 'Technical',
      name: 'Technical Concepts',
      desc: 'Master Core Computer Science principles. Topics cover Java, Python, Relational Databases (DBMS), and Operating Systems.',
      icon: Brain,
      color: 'from-purple-500/10 to-pink-500/10 text-purple-400 border-purple-500/10 hover:border-purple-500/30',
      glow: 'shadow-purple-500/5',
      topics: ['All', 'Java', 'Python', 'DBMS', 'OS'],
    },
    {
      id: 'Coding',
      name: 'Coding Practice',
      desc: 'Solve algorithms in an interactive code playground. Run tests and review optimal JavaScript solutions.',
      icon: Code,
      color: 'from-emerald-500/10 to-teal-500/10 text-emerald-400 border-emerald-500/10 hover:border-emerald-500/30',
      glow: 'shadow-emerald-500/5',
      topics: [],
    },
    {
      id: 'Aptitude',
      name: 'Aptitude & Math',
      desc: 'Practice quantitative and logical questions. Improve speed solving relative speeds, work schedules, ratios, and averages.',
      icon: Binary,
      color: 'from-amber-500/10 to-orange-500/10 text-amber-400 border-amber-500/10 hover:border-amber-500/30',
      glow: 'shadow-amber-500/5',
      topics: [],
    },
  ];

  const handleStart = () => {
    if (!selectedCategory) return;
    
    // Construct route params
    let path = `/practice?category=${selectedCategory}&mode=${selectedMode}&limit=${questionCount}`;
    if (selectedCategory === 'Technical' && selectedTopic !== 'All') {
      path += `&topic=${selectedTopic}`;
    }
    
    navigate(path);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight sm:text-4xl">
          Choose Practice Module
        </h1>
        <p className="text-sm text-slate-400 mt-2 max-w-xl mx-auto">
          Select a category to customize your study settings. Take self-paced training sessions or challenge yourself in a timed mock exam.
        </p>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isSelected = selectedCategory === cat.id;

          return (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.id);
                setSelectedTopic('All'); // Reset topic filter
              }}
              className={`glass-panel text-left rounded-2xl p-6 border transition-all duration-300 relative overflow-hidden group shadow-lg ${cat.glow} ${
                isSelected
                  ? 'border-sky-500 bg-sky-500/5 ring-1 ring-sky-500/30'
                  : cat.color
              }`}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="rounded-xl p-3 bg-slate-800/80 border border-white/5">
                  <Icon className="h-6 w-6" />
                </div>
                {isSelected && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-400 text-slate-900 font-bold text-xs">
                    ✓
                  </span>
                )}
              </div>
              <h3 className="text-lg font-bold text-slate-100 mb-2">{cat.name}</h3>
              <p className="text-xs text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors">
                {cat.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Configurations panel if a category is selected */}
      {selectedCategory && (
        <div className="glass-panel rounded-2xl border border-white/5 p-6 md:p-8 animate-fadeIn">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/5">
            <Settings className="h-5 w-5 text-sky-400" />
            <h2 className="text-lg font-bold text-slate-100">
              Configure {selectedCategory === 'Coding' ? 'Coding Playground' : `${selectedCategory} Session`}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Column 1: Mode Select (N/A for Coding since coding is always coding practice) */}
            <div>
              <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                Session Mode
              </span>
              {selectedCategory === 'Coding' ? (
                <div className="space-y-3">
                  <div className="flex items-start gap-3 rounded-xl border border-sky-500/20 bg-sky-500/5 p-4 text-slate-300">
                    <Code className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block font-semibold text-slate-200 text-sm">Interactive Sandbox</span>
                      <span className="block text-xs text-slate-400 mt-0.5">Write JS, compile tests, and unlock optimal codes.</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Practice Mode */}
                  <button
                    onClick={() => setSelectedMode('practice')}
                    className={`flex items-start gap-3 rounded-xl border p-4 w-full text-left transition-all ${
                      selectedMode === 'practice'
                        ? 'border-sky-500 bg-sky-500/5'
                        : 'border-white/5 hover:bg-slate-800/20'
                    }`}
                  >
                    <PlayCircle className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block font-semibold text-slate-200 text-sm">Quick Training</span>
                      <span className="block text-xs text-slate-400 mt-0.5">One-by-one question quiz. View ideal answers instantly.</span>
                    </div>
                  </button>

                  {/* Mock Mode */}
                  <button
                    onClick={() => setSelectedMode('mock')}
                    className={`flex items-start gap-3 rounded-xl border p-4 w-full text-left transition-all ${
                      selectedMode === 'mock'
                        ? 'border-purple-500 bg-purple-500/5'
                        : 'border-white/5 hover:bg-slate-800/20'
                    }`}
                  >
                    <ClipboardList className="h-5 w-5 text-purple-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block font-semibold text-slate-200 text-sm">Mock Interview</span>
                      <span className="block text-xs text-slate-400 mt-0.5">Timed session, sequential flow. Grades are saved to dashboard.</span>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Column 2: Topic select / options */}
            <div>
              {selectedCategory === 'Technical' ? (
                <>
                  <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                    Select Technology
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {categories.find(c => c.id === 'Technical').topics.map((topic) => (
                      <button
                        key={topic}
                        onClick={() => setSelectedTopic(topic)}
                        className={`rounded-xl border py-2.5 text-center text-xs font-semibold transition-all ${
                          selectedTopic === topic
                            ? 'border-purple-500 bg-purple-500/5 text-purple-300'
                            : 'border-white/5 bg-slate-900/20 text-slate-400 hover:bg-slate-850'
                        }`}
                      >
                        {topic}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                    Module details
                  </span>
                  <div className="rounded-xl border border-white/5 bg-slate-900/30 p-4 space-y-2.5 text-xs text-slate-400">
                    <div className="flex justify-between">
                      <span>Category:</span>
                      <span className="font-semibold text-slate-200">{selectedCategory}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Evaluation:</span>
                      <span className="font-semibold text-slate-200">
                        {selectedCategory === 'Coding' ? 'Unit Test Suites' : selectedMode === 'practice' ? 'Self Grading' : 'Auto scoring'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Estimated Duration:</span>
                      <span className="font-semibold text-slate-200">
                        {questionCount * (selectedCategory === 'Coding' ? 5 : 2)} minutes
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Column 3: Count and Start */}
            <div className="flex flex-col justify-between">
              <div>
                <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                  Number of Questions
                </span>
                <div className="flex gap-2">
                  {[3, 5, 10].map((num) => (
                    <button
                      key={num}
                      onClick={() => setQuestionCount(num)}
                      className={`flex-1 rounded-xl border py-2.5 text-center text-xs font-bold transition-all ${
                        questionCount === num
                          ? 'border-sky-500 bg-sky-500/5 text-sky-400'
                          : 'border-white/5 text-slate-400 hover:bg-slate-850'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleStart}
                className="mt-6 w-full rounded-xl bg-gradient-to-r from-sky-500 via-blue-500 to-purple-500 hover:from-sky-600 hover:to-purple-600 py-3 text-sm font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2 group"
              >
                <Sparkles className="h-4 w-4" />
                Start Session
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
