import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogOut, User, LayoutDashboard, Database, HelpCircle, GraduationCap } from 'lucide-react';

export const Navbar = () => {
  const { user, logout, isAuthenticated, isAdmin } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-[#0b0f19]/75 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <GraduationCap className="h-8 w-8 text-sky-400" />
              <span className="bg-gradient-to-r from-sky-400 to-purple-400 bg-clip-text text-xl font-extrabold tracking-tight text-transparent">
                PrepSpeak
              </span>
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            <Link
              to="/"
              className={`text-sm font-medium transition-colors hover:text-sky-400 ${
                isActive('/') ? 'text-sky-400 font-semibold' : 'text-slate-300'
              }`}
            >
              Home
            </Link>
            {isAuthenticated && (
              <>
                <Link
                  to="/categories"
                  className={`text-sm font-medium transition-colors hover:text-sky-400 ${
                    isActive('/categories') ? 'text-sky-400 font-semibold' : 'text-slate-300'
                  }`}
                >
                  Practice Categories
                </Link>
                <Link
                  to="/dashboard"
                  className={`text-sm font-medium transition-colors hover:text-sky-400 ${
                    isActive('/dashboard') ? 'text-sky-400 font-semibold' : 'text-slate-300'
                  }`}
                >
                  Dashboard
                </Link>
              </>
            )}
          </div>

          {/* User Section / CTA */}
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {/* Admin button if applicable */}
                {isAdmin && (
                  <Link
                    to="/admin"
                    className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-all ${
                      isActive('/admin')
                        ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:border-white/20'
                    }`}
                  >
                    <Database className="h-3.5 w-3.5" />
                    Admin
                  </Link>
                )}

                <div className="flex items-center gap-2 rounded-full bg-slate-800/60 border border-slate-700/50 pl-2 pr-3 py-1 text-slate-200">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-tr from-sky-400 to-purple-500 text-xs font-bold text-white uppercase">
                    {user.name.charAt(0)}
                  </div>
                  <span className="hidden sm:inline text-xs font-medium max-w-[100px] truncate">
                    {user.name}
                  </span>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/5 bg-slate-800/40 text-slate-400 transition-all hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20"
                  title="Logout"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-sm font-medium text-slate-300 transition-colors hover:text-sky-400"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-gradient-to-r from-sky-500 to-purple-500 hover:from-sky-600 hover:to-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-lg hover:shadow-sky-500/10 transition-all duration-300"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
