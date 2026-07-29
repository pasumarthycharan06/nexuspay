import React, { useState } from 'react';
import { INDIAN_EMPLOYEES_DATA } from '../../data/indianEmployees';
import {
  TrendingUp,
  Award,
  Sparkles,
  DollarSign,
  Plus,
  Star,
  CheckCircle2,
  Users,
  Search,
  Filter,
  X
} from 'lucide-react';

interface PerformanceRecord {
  id: string;
  name: string;
  role: string;
  department: string;
  avatar: string;
  kpiCompletion: number; // %
  rating: number; // 1-5
  recommendedBonus: string;
  bonusStatus: 'Awarded' | 'Pending Approval' | 'Not Eligible';
  lastReviewDate: string;
}

const INITIAL_PERFORMANCE: PerformanceRecord[] = INDIAN_EMPLOYEES_DATA.map((emp, index) => {
  const kpi = Math.min(105, Math.round(emp.performanceScore * 20));
  const statuses: PerformanceRecord['bonusStatus'][] = ['Awarded', 'Pending Approval', 'Awarded', 'Pending Approval', 'Not Eligible'];
  const bonus = Math.round((parseFloat(emp.baseSalary.replace(/[^0-9.]/g, '')) * (parseFloat(emp.bonusRate) || 10) / 100) / 12);

  return {
    id: `PERF-${emp.id}`,
    name: emp.name,
    role: emp.role,
    department: emp.department,
    avatar: emp.avatar,
    kpiCompletion: kpi,
    rating: emp.performanceScore,
    recommendedBonus: `$${bonus.toLocaleString()}`,
    bonusStatus: statuses[index % statuses.length],
    lastReviewDate: 'Mar 15, 2026',
  };
});

export const PerformanceView: React.FC = () => {
  const [reviews, setReviews] = useState<PerformanceRecord[]>(INITIAL_PERFORMANCE);
  const [showReviewModal, setShowReviewModal] = useState(false);

  // Form
  const [employeeName, setEmployeeName] = useState('');
  const [dept, setDept] = useState('Engineering');
  const [score, setScore] = useState('4.8');
  const [kpiVal, setKpiVal] = useState('95');
  const [bonusAmount, setBonusAmount] = useState('1200');

  const handleApproveBonus = (id: string) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, bonusStatus: 'Awarded' } : r))
    );
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeName) return;

    const newRev: PerformanceRecord = {
      id: `PERF-${reviews.length + 1}`,
      name: employeeName,
      role: 'Team Lead',
      department: dept,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      kpiCompletion: parseFloat(kpiVal) || 90,
      rating: parseFloat(score) || 4.5,
      recommendedBonus: `$${parseInt(bonusAmount).toLocaleString()}`,
      bonusStatus: 'Pending Approval',
      lastReviewDate: 'Today',
    };

    setReviews([newRev, ...reviews]);
    setShowReviewModal(false);
    setEmployeeName('');
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-slate-900 tracking-tight">
            Performance & Bonus Management
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Evaluate quarterly KPI scores, award merit bonuses, and align employee compensation with goal completion.
          </p>
        </div>

        <button
          onClick={() => setShowReviewModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 transition cursor-pointer"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>New Performance Review</span>
        </button>
      </div>

      {/* Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-400">Total Bonus Pool Distributed</span>
          <div className="text-2xl font-extrabold text-slate-900">$28,500</div>
          <div className="text-[11px] font-bold text-emerald-600">Q1 2025 Allocation</div>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-400">Avg KPI Achievement</span>
          <div className="text-2xl font-extrabold text-blue-600">95.8%</div>
          <div className="text-[11px] text-slate-400">+3.2% from Q4</div>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-400">Top Performers (5★)</span>
          <div className="text-2xl font-extrabold text-amber-500">18 Employees</div>
          <div className="text-[11px] font-bold text-amber-600">Eligible for Max Bonus</div>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-400">Pending Bonus Approvals</span>
          <div className="text-2xl font-extrabold text-purple-600">
            {reviews.filter((r) => r.bonusStatus === 'Pending Approval').length}
          </div>
          <div className="text-[11px] font-bold text-purple-600">Requires Sign-off</div>
        </div>
      </div>

      {/* Reviews Table */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900">Q1 Employee Performance Scorecards</h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-800">
            <thead className="border-b border-slate-200 bg-slate-50/70 text-slate-400 font-semibold text-[11px] uppercase">
              <tr>
                <th className="py-3 px-3">Employee</th>
                <th className="py-3 px-3">Department</th>
                <th className="py-3 px-3">KPI Completion</th>
                <th className="py-3 px-3">Rating Score</th>
                <th className="py-3 px-3">Recommended Bonus</th>
                <th className="py-3 px-3">Bonus Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reviews.map((rev) => (
                <tr key={rev.id} className="hover:bg-slate-50/60 transition">
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={rev.avatar}
                        alt={rev.name}
                        className="h-7 w-7 rounded-full object-cover"
                      />
                      <div>
                        <div className="font-bold text-slate-900">{rev.name}</div>
                        <div className="text-[10px] text-slate-400">{rev.role}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-3 font-semibold text-slate-700">{rev.department}</td>
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          style={{ width: `${Math.min(rev.kpiCompletion, 100)}%` }}
                          className="bg-blue-600 h-full rounded-full"
                        />
                      </div>
                      <span className="font-bold text-slate-900">{rev.kpiCompletion}%</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    <span className="font-extrabold text-amber-500">★ {rev.rating} / 5.0</span>
                  </td>
                  <td className="py-3.5 px-3 font-extrabold text-slate-900">{rev.recommendedBonus}</td>
                  <td className="py-3.5 px-3">
                    {rev.bonusStatus === 'Awarded' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 border border-emerald-200">
                        <CheckCircle2 className="h-3 w-3" />
                        Bonus Paid
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-600 border border-amber-200">
                        Pending Approval
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    {rev.bonusStatus === 'Pending Approval' ? (
                      <button
                        onClick={() => handleApproveBonus(rev.id)}
                        className="rounded-lg bg-blue-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-blue-700 transition cursor-pointer shadow-xs"
                      >
                        Approve Bonus
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-medium">Finalized</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* NEW REVIEW MODAL */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 text-slate-900 shadow-2xl border border-slate-200">
            <h3 className="text-lg font-extrabold text-slate-900">Performance & Bonus Evaluation</h3>
            <p className="mt-0.5 text-xs text-slate-500">Record quarterly rating score and suggest performance bonus.</p>

            <form onSubmit={handleAddReview} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Employee Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={employeeName}
                  onChange={(e) => setEmployeeName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Department</label>
                <select
                  value={dept}
                  onChange={(e) => setDept(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none cursor-pointer"
                >
                  <option value="Engineering">Engineering</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Sales">Sales</option>
                  <option value="HR">HR</option>
                  <option value="Finance">Finance</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Star Rating (1-5)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    value={score}
                    onChange={(e) => setScore(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">KPI Score (%)</label>
                  <input
                    type="number"
                    value={kpiVal}
                    onChange={(e) => setKpiVal(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Recommended Bonus Amount ($)</label>
                <input
                  type="number"
                  value={bonusAmount}
                  onChange={(e) => setBonusAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="pt-3 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="rounded-xl bg-slate-100 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2 font-bold text-white shadow-md hover:bg-blue-700 cursor-pointer"
                >
                  Submit Evaluation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
