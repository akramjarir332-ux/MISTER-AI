import React, { useState } from 'react';
import { X, User, Mail, ShieldCheck, Sparkles, Check, LogOut, Zap } from 'lucide-react';
import { UserProfile } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onUpdateUser: (user: UserProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  user,
  onUpdateUser,
}) => {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [isSigningIn, setIsSigningIn] = useState(!user.isLoggedIn);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({
      ...user,
      name: name || 'مبدع الذكاء الاصطناعي',
      email: email || 'creator@misterai.video',
      isLoggedIn: true,
    });
    onClose();
  };

  const handleLogout = () => {
    onUpdateUser({
      ...user,
      isLoggedIn: false,
      name: 'مستخدم ضيف',
      email: 'guest@misterai.video',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-md rounded-3xl bg-[#090c19] border border-cyan-500/40 p-6 sm:p-8 shadow-2xl shadow-cyan-950/80 space-y-6">
        
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-5 left-5 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-purple-600 p-[2px] mx-auto shadow-lg shadow-cyan-500/30">
            <div className="w-full h-full bg-[#090c19] rounded-[14px] flex items-center justify-center">
              <Zap className="w-7 h-7 text-cyan-400 fill-cyan-400" />
            </div>
          </div>
          <h3 className="text-xl font-black text-white">
            {user.isLoggedIn ? 'الملف الشخصي للمنشئ' : 'تسجيل الدخول في Mister AI Video'}
          </h3>
          <p className="text-xs text-slate-400">
            احفظ فيديوهاتك وسجل إبداعاتك ومشاريعك السحابية مجاناً
          </p>
        </div>

        {/* Features Checklist */}
        <div className="p-3.5 rounded-2xl bg-cyan-950/40 border border-cyan-500/30 space-y-2 text-xs text-slate-300">
          <div className="flex items-center gap-2 text-cyan-300 font-bold">
            <Check className="w-4 h-4 text-cyan-400" />
            <span>توليد فيديو غير محدود مجاناً (Free Unlimited Tier)</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-cyan-400" />
            <span>تصدير ملفات MP4 بدقة 1080p سينمائية</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-cyan-400" />
            <span>نظام تقسيم القصص والمشاهد الطويلة التلقائي</span>
          </div>
        </div>

        {user.isLoggedIn ? (
          <div className="space-y-4 pt-2">
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">الاسم:</span>
                <span className="font-bold text-white">{user.name}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">البريد:</span>
                <span className="font-mono text-cyan-300">{user.email}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">الخطة الحالية:</span>
                <span className="font-bold text-purple-300">{user.plan}</span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full py-3 rounded-xl bg-slate-800 hover:bg-red-950/60 border border-slate-700 hover:border-red-500/40 text-slate-300 hover:text-red-300 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>تسجيل الخروج والعودة كضيف</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-cyan-400" />
                <span>اسم المستخدم</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="أدخل اسمك أو لقبك الإبداعي..."
                className="w-full p-3 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-semibold focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-purple-400" />
                <span>البريد الإلكتروني</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full p-3 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-semibold focus:outline-none focus:border-cyan-400 text-left"
                dir="ltr"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-extrabold text-sm shadow-lg shadow-cyan-500/25 transition-all hover:scale-105"
            >
              دخول مجاني والبدء في الإنشاء
            </button>
          </form>
        )}

      </div>
    </div>
  );
};
