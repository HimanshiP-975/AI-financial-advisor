import React, { useState, useEffect } from 'react';
import { FinancialData, User, UserProfile } from './types';
import FinancialForm from './components/FinancialForm';
import FinancialDashboard from './components/FinancialDashboard';
import AIAdvice from './components/AIAdvice';
import Auth from './components/Auth';
import { getFinancialAdvice } from './services/gemini';
import { Wallet, ChevronLeft, Sparkles, LayoutDashboard, FileText, LogOut, User as UserIcon, Loader2, ShieldCheck, TrendingUp, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [financialData, setFinancialData] = useState<FinancialData | null>(null);
  const [profile, setProfile] = useState<UserProfile>('professional');
  const [advice, setAdvice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'advice' | 'profile'>('dashboard');

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me');
      if (response.ok) {
        const data = await response.json();
        setUser(data);
        if (data.financial_data) {
          setFinancialData(JSON.parse(data.financial_data));
        }
        if (data.profile) {
          setProfile(data.profile);
        }
      }
    } catch (err) {
      console.error('Auth check failed:', err);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAuthSuccess = (userData: User) => {
    setUser(userData);
    if (userData.financial_data) {
      setFinancialData(typeof userData.financial_data === 'string' ? JSON.parse(userData.financial_data) : userData.financial_data);
    }
    if (userData.profile) {
      setProfile(userData.profile);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setFinancialData(null);
    setAdvice(null);
  };

  const handleDataSubmit = async (data: FinancialData, userProfile: UserProfile) => {
    setFinancialData(data);
    setProfile(userProfile);
    setLoading(true);
    setActiveTab('dashboard');

    try {
      // Save to DB
      await fetch('/api/user/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: userProfile, financial_data: data }),
      });

      const result = await getFinancialAdvice(data, userProfile);
      setAdvice(result || "No advice generated.");
    } catch (error) {
      console.error("Failed to get advice:", error);
      setAdvice("Error generating advice. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setActiveTab('dashboard')}>
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-100 group-hover:scale-105 transition-transform">
              <Wallet className="w-7 h-7" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-xl font-black tracking-tight text-slate-900">FinAI Advisor</h1>
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Intelligent Wealth</span>
            </div>
          </div>
          
          {user && (
            <div className="flex items-center gap-6">
              <div className="hidden md:flex items-center gap-1 bg-slate-100 p-1.5 rounded-2xl">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold transition-all ${
                    activeTab === 'dashboard' ? 'bg-white text-slate-900 shadow-lg shadow-slate-200/50' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </button>
                <button
                  onClick={() => setActiveTab('advice')}
                  className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold transition-all ${
                    activeTab === 'advice' ? 'bg-white text-slate-900 shadow-lg shadow-slate-200/50' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  AI Advice
                </button>
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold transition-all ${
                    activeTab === 'profile' ? 'bg-white text-slate-900 shadow-lg shadow-slate-200/50' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <UserIcon className="w-4 h-4" />
                  Profile
                </button>
              </div>

              <div className="h-8 w-px bg-slate-200" />

              <button
                onClick={handleLogout}
                className="p-3 text-slate-400 hover:text-rose-500 transition-colors rounded-xl hover:bg-rose-50"
                title="Logout"
              >
                <LogOut className="w-6 h-6" />
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-16">
        <AnimatePresence mode="wait">
          {!user ? (
            <motion.div
              key="auth"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-16"
            >
              <div className="text-center space-y-6 max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full text-sm font-black uppercase tracking-widest mb-4">
                  <ShieldCheck className="w-4 h-4" />
                  Secure & Private
                </div>
                <h2 className="text-5xl font-black text-slate-900 sm:text-7xl tracking-tight leading-[1.1]">
                  Your AI Partner for <span className="text-indigo-600">Wealth Creation.</span>
                </h2>
                <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-2xl mx-auto">
                  Modular financial planning for students, professionals, and retirees. 
                  Analyze real-world data and get actionable insights instantly.
                </p>
              </div>
              <Auth onAuthSuccess={handleAuthSuccess} />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-16">
                {[
                  { icon: TrendingUp, title: 'Personal Analysis', desc: 'Real-time overview of budget ratios, savings rates, and DTI balance.', color: 'text-emerald-500', bg: 'bg-emerald-50' },
                  { icon: Target, title: 'Goal Planning', desc: 'Calculate monthly savings requirements and risk-adjusted strategies.', color: 'text-amber-500', bg: 'bg-amber-50' },
                  { icon: Sparkles, title: 'Gemini 2.0 AI', desc: 'Contextual financial behavior interpretation for smarter growth.', color: 'text-indigo-500', bg: 'bg-indigo-50' }
                ].map((feature, i) => (
                  <div key={i} className="p-8 bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 space-y-4">
                    <div className={`w-14 h-14 ${feature.bg} rounded-2xl flex items-center justify-center ${feature.color}`}>
                      <feature.icon className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-black text-slate-900">{feature.title}</h3>
                    <p className="text-slate-500 font-medium leading-relaxed">{feature.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : !financialData || activeTab === 'profile' ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-12"
            >
              <div className="text-center space-y-4 max-w-2xl mx-auto">
                <h2 className="text-4xl font-black text-slate-900 tracking-tight">
                  {financialData ? 'Update Your Profile' : 'Setup Your Financial Profile'}
                </h2>
                <p className="text-lg text-slate-500 font-medium leading-relaxed">
                  Provide your current financial details to receive tailored advice for your life stage.
                </p>
              </div>
              <FinancialForm 
                initialData={financialData || undefined} 
                initialProfile={profile}
                onDataSubmit={handleDataSubmit} 
              />
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-10"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1">
                  <h2 className="text-3xl font-black text-slate-900">
                    {activeTab === 'dashboard' ? 'Financial Dashboard' : 'AI Recommendations'}
                  </h2>
                  <p className="text-slate-500 font-medium">
                    Profile: <span className="text-indigo-600 capitalize">{profile}</span> • {user.email}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setActiveTab('profile')}
                    className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300 transition-all rounded-2xl font-bold shadow-sm"
                  >
                    <ChevronLeft className="w-5 h-5" />
                    Edit Data
                  </button>
                  <div className="hidden sm:flex items-center gap-2 text-slate-400 text-sm font-bold bg-slate-100 px-4 py-3 rounded-2xl">
                    <FileText className="w-4 h-4" />
                    {new Date().toLocaleTimeString()}
                  </div>
                </div>
              </div>

              {activeTab === 'dashboard' ? (
                <FinancialDashboard data={financialData} />
              ) : (
                <AIAdvice advice={advice} loading={loading} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="py-20 border-t border-slate-200 mt-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
              <Wallet className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-black tracking-tight text-slate-900">FinAI Advisor</h1>
          </div>
          
          <p className="text-slate-400 text-sm font-bold">
            &copy; {new Date().getFullYear()} FinAI Advisor. Intelligent Wealth Management.
          </p>
          
          <div className="flex gap-8 text-slate-400 text-sm font-bold">
            <a href="#" className="hover:text-indigo-600 transition-colors">Privacy</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Terms</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
