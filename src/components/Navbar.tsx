import React, { useState } from 'react';
import { Video, Film, BookOpen, FolderHeart, Sparkles, User, Zap, Menu, X } from 'lucide-react';
import { UserProfile } from '../types';

interface NavbarProps {
  activeTab: 'studio' | 'story' | 'my-videos' | 'showcase';
  setActiveTab: (tab: 'studio' | 'story' | 'my-videos' | 'showcase') => void;
  savedVideosCount: number;
  user: UserProfile;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  savedVideosCount,
  user,
  onOpenAuth,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-cyan-900/30 bg-[#070913]/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Logo & Brand */}
        <div 
          onClick={() => setActiveTab('studio')}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-purple-600 p-[2px] shadow-lg shadow-cyan-500/20 group-hover:shadow-cyan-500/40 transition-all duration-300">
            <div className="w-full h-full bg-[#070913] rounded-[10px] flex items-center justify-center">
              <Zap className="w-6 h-6 text-cyan-400 fill-cyan-400 group-hover:scale-110 transition-transform" />
            </div>
            <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 opacity-30 blur-sm group-hover:opacity-75 transition duration-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl sm:text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-cyan-200 to-cyan-400">
                Mister AI
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gradient-to-r from-purple-600/40 to-cyan-600/40 border border-cyan-500/40 text-cyan-300 font-semibold uppercase tracking-wider">
                Video 3.0
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
              توليد الفيديوهات السينمائية بالذكاء الاصطناعي
            </p>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1 bg-[#0f1429]/80 border border-slate-800/80 rounded-2xl p-1.5 shadow-inner">
          <button
            id="nav-tab-studio"
            onClick={() => setActiveTab('studio')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 ${
              activeTab === 'studio'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>استوديو التوليد</span>
          </button>

          <button
            id="nav-tab-story"
            onClick={() => setActiveTab('story')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 ${
              activeTab === 'story'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/25'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>قصة إلى فيديو</span>
            <span className="text-[10px] bg-purple-500/30 text-purple-200 border border-purple-400/40 px-1.5 py-0.2 rounded-full">
              AI Smart
            </span>
          </button>

          <button
            id="nav-tab-my-videos"
            onClick={() => setActiveTab('my-videos')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 relative ${
              activeTab === 'my-videos'
                ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow-lg shadow-cyan-500/25'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <FolderHeart className="w-4 h-4" />
            <span>فيديوهاتي</span>
            {savedVideosCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-cyan-500 text-black text-xs font-black flex items-center justify-center">
                {savedVideosCount}
              </span>
            )}
          </button>

          <button
            id="nav-tab-showcase"
            onClick={() => setActiveTab('showcase')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 ${
              activeTab === 'showcase'
                ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-500/25'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>المعرض</span>
          </button>
        </nav>

        {/* User / Credits / Action Area */}
        <div className="flex items-center gap-3">
          {/* Free Tier Credits Pill */}
          <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-950/80 to-purple-950/80 border border-cyan-500/30 text-xs">
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-slate-300 font-medium">الخطة المجانية:</span>
            <span className="text-cyan-300 font-extrabold">توليد غير محدود ✨</span>
          </div>

          {/* User Profile Button */}
          <button
            id="btn-user-profile"
            onClick={onOpenAuth}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:border-cyan-500/50 text-slate-200 hover:text-white text-sm font-semibold transition-all duration-200"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
              {user.isLoggedIn ? user.name.slice(0, 1).toUpperCase() : <User className="w-4 h-4" />}
            </div>
            <span className="hidden sm:inline text-xs font-bold text-slate-200">
              {user.isLoggedIn ? user.name : 'تسجيل الدخول'}
            </span>
          </button>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-[#0a0d1a] px-4 py-4 space-y-2">
          <button
            onClick={() => { setActiveTab('studio'); setMobileMenuOpen(false); }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold ${
              activeTab === 'studio' ? 'bg-cyan-600 text-white' : 'text-slate-300 bg-slate-900/60'
            }`}
          >
            <span className="flex items-center gap-2"><Video className="w-4 h-4" /> استوديو التوليد</span>
          </button>
          <button
            onClick={() => { setActiveTab('story'); setMobileMenuOpen(false); }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold ${
              activeTab === 'story' ? 'bg-purple-600 text-white' : 'text-slate-300 bg-slate-900/60'
            }`}
          >
            <span className="flex items-center gap-2"><BookOpen className="w-4 h-4" /> قصة إلى فيديو (Smart Multi-Scene)</span>
          </button>
          <button
            onClick={() => { setActiveTab('my-videos'); setMobileMenuOpen(false); }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold ${
              activeTab === 'my-videos' ? 'bg-cyan-600 text-white' : 'text-slate-300 bg-slate-900/60'
            }`}
          >
            <span className="flex items-center gap-2"><FolderHeart className="w-4 h-4" /> مكتبة فيديوهاتي</span>
            {savedVideosCount > 0 && <span className="px-2 py-0.5 rounded-full bg-cyan-400 text-black text-xs font-bold">{savedVideosCount}</span>}
          </button>
          <button
            onClick={() => { setActiveTab('showcase'); setMobileMenuOpen(false); }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold ${
              activeTab === 'showcase' ? 'bg-amber-600 text-white' : 'text-slate-300 bg-slate-900/60'
            }`}
          >
            <span className="flex items-center gap-2"><Sparkles className="w-4 h-4" /> المعرض الإبداعي</span>
          </button>
        </div>
      )}
    </header>
  );
};
