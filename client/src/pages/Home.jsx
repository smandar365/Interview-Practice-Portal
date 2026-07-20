import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ArrowRight, MessageSquare, Code, Brain, Zap, Clock, ShieldCheck } from 'lucide-react';

export const Home = () => {
  const { isAuthenticated } = useContext(AuthContext);

  const features = [
    {
      icon: MessageSquare,
      title: 'HR Interview Skills',
      desc: 'Formulate outstanding responses to standard personality, work-ethic, and situational questions.',
      color: 'from-blue-500/20 to-cyan-500/20 text-sky-400',
    },
    {
      icon: Brain,
      title: 'Technical & Aptitude',
      desc: 'Test your concepts in Java, Python, SQL, Operating Systems, and math problem-solving.',
      color: 'from-purple-500/20 to-pink-500/20 text-purple-400',
    },
    {
      icon: Code,
      title: 'Coding Sandbox',
      desc: 'Solve algorithm questions by writing executable JavaScript code directly in the browser editor.',
      color: 'from-emerald-500/20 to-teal-500/20 text-emerald-400',
    },
  ];

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-between">
      {/* Background Neon Glows */}
      <div className="absolute top-1/4 left-1/4 -z-10 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl"></div>
      <div className="absolute top-1/3 right-1/4 -z-10 h-80 w-80 rounded-full bg-purple-500/10 blur-3xl"></div>

      {/* Hero Section */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-12 flex-grow flex flex-col justify-center">
        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/20 bg-sky-400/5 px-3 py-1 text-xs font-semibold text-sky-300 mb-6">
            <Zap className="h-3 w-3 fill-current" />
            Empowering Next-Gen Technical Preparation
          </div>
          
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
            Ace Your Technical and <br />
            <span className="bg-gradient-to-r from-sky-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              HR Mock Interviews
            </span>
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-slate-400 leading-relaxed">
            PrepSpeak helps you practice coding, test databases, answer key technical questions, and track scores on a visual dashboard with detailed review histories.
          </p>

          <div className="mt-10 flex justify-center gap-4">
            {isAuthenticated ? (
              <Link
                to="/categories"
                className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-500 to-purple-500 hover:from-sky-600 hover:to-purple-600 px-6 py-3.5 text-base font-bold text-white shadow-xl hover:shadow-sky-500/10 transition-all duration-300"
              >
                Go to Practice
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-500 to-purple-500 hover:from-sky-600 hover:to-purple-600 px-6 py-3.5 text-base font-bold text-white shadow-xl hover:shadow-sky-500/10 transition-all duration-300"
                >
                  Create Free Account
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/login"
                  className="rounded-full border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 px-6 py-3.5 text-base font-bold text-slate-300 transition-all duration-300"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Feature Grid */}
        <div className="mx-auto mt-20 max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="glass-panel glass-panel-hover rounded-2xl p-6 flex flex-col items-start"
              >
                <div className={`rounded-xl p-3 bg-gradient-to-br ${feat.color} mb-4`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-200">{feat.title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </main>

      {/* Footer Info */}
      <footer className="w-full border-t border-white/5 py-6">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Practice Anytime</span>
            <span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5" /> Secure Progress</span>
          </div>
          <div>
            &copy; {new Date().getFullYear()} PrepSpeak Portal. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
