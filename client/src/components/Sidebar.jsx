import React from 'react';
import { BarChart3, History, Award, User } from 'lucide-react';

export const Sidebar = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'overview', name: 'Overview', icon: BarChart3 },
    { id: 'interviews', name: 'Mock Sessions', icon: History },
    { id: 'history', name: 'Practice History', icon: Award },
  ];

  return (
    <aside className="w-full md:w-64 shrink-0 rounded-2xl border border-white/5 bg-[#1e293b]/25 p-4 backdrop-blur-md">
      <div className="space-y-1.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-sky-500/10 to-purple-500/10 text-sky-400 border-l-2 border-sky-400'
                  : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'text-sky-400' : 'text-slate-400'}`} />
              {item.name}
            </button>
          );
        })}
      </div>
    </aside>
  );
};

export default Sidebar;
