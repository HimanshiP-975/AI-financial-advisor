import React from 'react';
import { FinancialData, FinancialAnalysis } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { TrendingUp, TrendingDown, AlertCircle, CheckCircle2, DollarSign, PieChart as PieChartIcon } from 'lucide-react';

interface FinancialDashboardProps {
  data: FinancialData;
}

export default function FinancialDashboard({ data }: FinancialDashboardProps) {
  const totalExpenses = Object.values(data.expenses).reduce((a, b) => a + b, 0);
  const totalDebt = Object.values(data.debts).reduce((a, b) => a + b, 0);
  const savingsRate = data.income > 0 ? ((data.income - totalExpenses) / data.income) * 100 : 0;
  const debtToIncomeRatio = data.income > 0 ? (totalDebt / (data.income * 12)) * 100 : 0;
  const budgetRatio = data.income > 0 ? (totalExpenses / data.income) * 100 : 0;

  const expenseData = Object.entries(data.expenses)
    .filter(([_, value]) => value > 0)
    .map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }));

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#64748b'];

  const getBudgetStatus = () => {
    if (savingsRate > 20 && budgetRatio < 70) return { label: 'Healthy', color: 'text-emerald-500', icon: CheckCircle2, bg: 'bg-emerald-50' };
    if (savingsRate > 0 && budgetRatio < 90) return { label: 'Warning', color: 'text-amber-500', icon: AlertCircle, bg: 'bg-amber-50' };
    return { label: 'Critical', color: 'text-rose-500', icon: AlertCircle, bg: 'bg-rose-50' };
  };

  const status = getBudgetStatus();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-2">
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Savings Rate</p>
          <div className="flex items-baseline gap-2">
            <h3 className={`text-3xl font-black ${savingsRate >= 20 ? 'text-emerald-600' : 'text-slate-900'}`}>
              {savingsRate.toFixed(1)}%
            </h3>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500" style={{ width: `${Math.max(0, Math.min(100, savingsRate))}%` }} />
          </div>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-2">
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Budget Ratio</p>
          <h3 className="text-3xl font-black text-slate-900">{budgetRatio.toFixed(1)}%</h3>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className={`h-full ${budgetRatio > 90 ? 'bg-rose-500' : 'bg-indigo-500'}`} style={{ width: `${Math.min(100, budgetRatio)}%` }} />
          </div>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-2">
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">DTI Ratio</p>
          <h3 className="text-3xl font-black text-slate-900">{debtToIncomeRatio.toFixed(1)}%</h3>
          <p className="text-xs text-slate-400">Debt-to-Annual-Income</p>
        </div>

        <div className={`p-6 rounded-2xl border border-slate-100 shadow-sm space-y-2 ${status.bg}`}>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Status</p>
          <div className="flex items-center gap-2">
            <status.icon className={`w-6 h-6 ${status.color}`} />
            <h3 className={`text-3xl font-black ${status.color}`}>{status.label}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-6">
          <h3 className="text-xl font-semibold flex items-center gap-2 text-slate-800">
            <PieChartIcon className="w-5 h-5 text-blue-500" />
            Expense Breakdown
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expenseData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {expenseData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  formatter={(value: number) => [`$${value}`, 'Amount']}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-6">
          <h3 className="text-xl font-semibold flex items-center gap-2 text-slate-800">
            <TrendingUp className="w-5 h-5 text-emerald-500" />
            Income vs Expenses
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { name: 'Income', amount: data.income, fill: '#10b981' },
                { name: 'Expenses', amount: totalExpenses, fill: '#ef4444' }
              ]}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                  {[{ fill: '#10b981' }, { fill: '#ef4444' }].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {data.goals.length > 0 && (
        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-6">
          <h3 className="text-xl font-semibold flex items-center gap-2 text-slate-800">
            <TrendingUp className="w-5 h-5 text-amber-500" />
            Financial Goals Progress
          </h3>
          <div className="space-y-6">
            {data.goals.map((goal, index) => {
              const progress = Math.min((data.savings / goal.targetAmount) * 100, 100);
              return (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-slate-700">{goal.name}</span>
                    <span className="text-slate-500">${data.savings.toLocaleString()} / ${goal.targetAmount.toLocaleString()}</span>
                  </div>
                  <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-amber-500 rounded-full transition-all duration-1000 ease-out"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-400">Target Date: {new Date(goal.deadline).toLocaleDateString()}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
