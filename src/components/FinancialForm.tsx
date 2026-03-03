import React, { useState } from 'react';
import { FinancialData, UserProfile } from '../types';
import { Plus, Trash2, DollarSign, Wallet, CreditCard, Target, UserCircle } from 'lucide-react';

interface FinancialFormProps {
  initialData?: FinancialData;
  initialProfile?: UserProfile;
  onDataSubmit: (data: FinancialData, profile: UserProfile) => void;
}

export default function FinancialForm({ initialData, initialProfile, onDataSubmit }: FinancialFormProps) {
  const [profile, setProfile] = useState<UserProfile>(initialProfile || 'professional');
  const [data, setData] = useState<FinancialData>(initialData || {
    income: 0,
    expenses: {
      housing: 0,
      food: 0,
      transport: 0,
      utilities: 0,
      entertainment: 0,
      other: 0,
    },
    savings: 0,
    debts: {
      creditCards: 0,
      loans: 0,
      mortgage: 0,
    },
    goals: [{ name: '', targetAmount: 0, deadline: '' }],
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, category?: keyof FinancialData | 'expenses' | 'debts', subCategory?: string) => {
    const value = parseFloat(e.target.value) || 0;
    
    if (category === 'expenses' && subCategory) {
      setData(prev => ({
        ...prev,
        expenses: { ...prev.expenses, [subCategory]: value }
      }));
    } else if (category === 'debts' && subCategory) {
      setData(prev => ({
        ...prev,
        debts: { ...prev.debts, [subCategory]: value }
      }));
    } else if (category && !subCategory) {
      setData(prev => ({ ...prev, [category]: value }));
    }
  };

  const handleGoalChange = (index: number, field: string, value: string | number) => {
    const newGoals = [...data.goals];
    newGoals[index] = { ...newGoals[index], [field]: value };
    setData(prev => ({ ...prev, goals: newGoals }));
  };

  const addGoal = () => {
    setData(prev => ({
      ...prev,
      goals: [...prev.goals, { name: '', targetAmount: 0, deadline: '' }]
    }));
  };

  const removeGoal = (index: number) => {
    setData(prev => ({
      ...prev,
      goals: prev.goals.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onDataSubmit(data, profile);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl mx-auto p-8 bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100">
      <div className="space-y-6">
        <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
          <UserCircle className="w-7 h-7 text-indigo-500" />
          User Profile
        </h2>
        <div className="grid grid-cols-3 gap-4">
          {(['student', 'professional', 'retiree'] as UserProfile[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setProfile(p)}
              className={`py-3 px-4 rounded-xl text-sm font-semibold transition-all border-2 ${
                profile === p 
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm' 
                  : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200'
              }`}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
          <DollarSign className="w-7 h-7 text-emerald-500" />
          Income & Savings
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-600">Monthly Income ($)</label>
            <input
              type="number"
              value={data.income || ''}
              onChange={(e) => handleInputChange(e, 'income')}
              className="w-full p-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all text-lg font-medium"
              placeholder="e.g. 5000"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-600">Total Savings ($)</label>
            <input
              type="number"
              value={data.savings || ''}
              onChange={(e) => handleInputChange(e, 'savings')}
              className="w-full p-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all text-lg font-medium"
              placeholder="e.g. 10000"
              required
            />
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
          <Wallet className="w-7 h-7 text-blue-500" />
          Monthly Expenses
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.entries(data.expenses).map(([key, value]) => (
            <div key={key} className="space-y-2">
              <label className="text-sm font-semibold text-slate-600 capitalize">{key} ($)</label>
              <input
                type="number"
                value={value || ''}
                onChange={(e) => handleInputChange(e, 'expenses', key)}
                className="w-full p-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all"
                placeholder="0"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
          <CreditCard className="w-7 h-7 text-rose-500" />
          Current Debts
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.entries(data.debts).map(([key, value]) => (
            <div key={key} className="space-y-2">
              <label className="text-sm font-semibold text-slate-600 capitalize">{key.replace(/([A-Z])/g, ' $1')} ($)</label>
              <input
                type="number"
                value={value || ''}
                onChange={(e) => handleInputChange(e, 'debts', key)}
                className="w-full p-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 outline-none transition-all"
                placeholder="0"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
            <Target className="w-7 h-7 text-amber-500" />
            Financial Goals
          </h2>
          <button
            type="button"
            onClick={addGoal}
            className="flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-700 rounded-xl text-sm font-bold hover:bg-amber-100 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Goal
          </button>
        </div>
        <div className="space-y-6">
          {data.goals.map((goal, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 bg-slate-50 rounded-2xl relative group border border-slate-100">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Goal Name</label>
                <input
                  type="text"
                  value={goal.name}
                  onChange={(e) => handleGoalChange(index, 'name', e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none"
                  placeholder="e.g. New Car"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Target Amount ($)</label>
                <input
                  type="number"
                  value={goal.targetAmount || ''}
                  onChange={(e) => handleGoalChange(index, 'targetAmount', parseFloat(e.target.value) || 0)}
                  className="w-full p-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none font-medium"
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Deadline</label>
                <input
                  type="date"
                  value={goal.deadline}
                  onChange={(e) => handleGoalChange(index, 'deadline', e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none"
                />
              </div>
              {data.goals.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeGoal(index)}
                  className="absolute -right-3 -top-3 p-2 bg-white rounded-full shadow-lg border border-slate-100 text-slate-400 hover:text-rose-500 transition-all opacity-0 group-hover:opacity-100 scale-90 hover:scale-100"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-bold text-xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 active:scale-[0.98] mt-8"
      >
        Update Financial Profile
      </button>
    </form>
  );
}
