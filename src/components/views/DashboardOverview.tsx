import React, { useState } from 'react';
import { INDIAN_EMPLOYEES_DATA } from '../../data/indianEmployees';
import { useNexusPay } from '../../context/NexusPayContext';
import {
  Users,
  Building2,
  CalendarCheck,
  UserX,
  Award,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Plus,
  ArrowRight,
  Clock,
  Sparkles,
  CheckCircle2,
  FileText,
  UserCheck,
  BarChart2,
  PieChart
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

interface DashboardOverviewProps {
  onNavigate: (menuItem: string) => void;
}

const SALARY_TREND_DATA = [
  { month: 'Oct 2025', baseSalary: 122000, bonus: 18500, netTakeHome: 114200, employees: 46 },
  { month: 'Nov 2025', baseSalary: 125000, bonus: 21000, netTakeHome: 118500, employees: 48 },
  { month: 'Dec 2025', baseSalary: 128500, bonus: 32000, netTakeHome: 131800, employees: 50 },
  { month: 'Jan 2026', baseSalary: 131000, bonus: 24500, netTakeHome: 125100, employees: 50 },
  { month: 'Feb 2026', baseSalary: 132800, bonus: 26000, netTakeHome: 128400, employees: 51 },
  { month: 'Mar 2026', baseSalary: 134600, bonus: 28500, netTakeHome: 131200, employees: 52 },
];

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({ onNavigate }) => {
  const [activeMetric, setActiveMetric] = useState<'all' | 'salary' | 'bonus'>('all');

  const { employees } = useNexusPay();

  const totalEmployees = employees.length;
  const activeCount = employees.filter((e) => e.status === 'Active').length;
  const onLeaveCount = employees.filter((e) => e.status === 'On Leave').length;
  const departmentsCount = new Set(employees.map((e) => e.department)).size;

  const presentCount = Math.round(activeCount * 0.96) || (totalEmployees - onLeaveCount);
  const absentCount = totalEmployees - presentCount;
  const attendanceRate = totalEmployees > 0 ? ((presentCount / totalEmployees) * 100).toFixed(1) : '100.0';

  const totalMonthlyPayroll = employees.reduce((acc, emp) => {
    const annual = parseFloat(emp.baseSalary.replace(/[^0-9.]/g, '')) || 0;
    return acc + Math.round(annual / 12);
  }, 0);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/95 text-white p-3 rounded-xl shadow-xl border border-slate-700 text-xs space-y-1.5 backdrop-blur-md">
          <p className="font-extrabold text-blue-400 border-b border-slate-800 pb-1">{label} Payroll Summary</p>
          {payload.map((entry: any, index: number) => (
            <div key={`item-${index}`} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5" style={{ color: entry.color }}>
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
                {entry.name}:
              </span>
              <span className="font-extrabold">${entry.value.toLocaleString()}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };
  return (
    <div className="space-y-6">
      {/* Dynamic Synced KPI Top Cards (OrcaHR exact layout) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Employees */}
        <div
          onClick={() => onNavigate('Employee Directory')}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs hover:shadow-md hover:border-purple-300 transition-all duration-200 cursor-pointer space-y-3"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 leading-tight">Total Employees</h3>
              <p className="text-[11px] text-slate-400 font-medium">Employee count includes all staff</p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-3xl font-black text-slate-900 tracking-tight">{totalEmployees}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onNavigate('Employee Directory');
              }}
              className="px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1 cursor-pointer border border-slate-200/60"
            >
              <span>Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 pt-1 text-[11px] font-bold">
            <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-600 font-extrabold flex items-center gap-0.5">
              <TrendingUp className="h-3 w-3" />
              +10%
            </span>
            <span className="text-slate-400 font-medium">vs Last Year</span>
          </div>
        </div>

        {/* Card 2: Departments */}
        <div
          onClick={() => onNavigate('Employee Directory')}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs hover:shadow-md hover:border-blue-300 transition-all duration-200 cursor-pointer space-y-3"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 leading-tight">Departments</h3>
              <p className="text-[11px] text-slate-400 font-medium">Total divisions in the company</p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-3xl font-black text-slate-900 tracking-tight">{departmentsCount}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onNavigate('Employee Directory');
              }}
              className="px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1 cursor-pointer border border-slate-200/60"
            >
              <span>Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 pt-1 text-[11px] font-bold">
            <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-600 font-extrabold flex items-center gap-0.5">
              <TrendingUp className="h-3 w-3" />
              +15%
            </span>
            <span className="text-slate-400 font-medium">vs Last Year</span>
          </div>
        </div>

        {/* Card 3: Today Presents */}
        <div
          onClick={() => onNavigate('Attendance & Leave')}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs hover:shadow-md hover:border-indigo-300 transition-all duration-200 cursor-pointer space-y-3"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <CalendarCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 leading-tight">Today Presents</h3>
              <p className="text-[11px] text-slate-400 font-medium">Total present employees</p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-3xl font-black text-slate-900 tracking-tight">{presentCount}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onNavigate('Attendance & Leave');
              }}
              className="px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1 cursor-pointer border border-slate-200/60"
            >
              <span>Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 pt-1 text-[11px] font-bold">
            <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-600 font-extrabold flex items-center gap-0.5">
              <TrendingUp className="h-3 w-3" />
              +20%
            </span>
            <span className="text-slate-400 font-medium">vs Yesterday</span>
          </div>
        </div>

        {/* Card 4: Today Absents */}
        <div
          onClick={() => onNavigate('Attendance & Leave')}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs hover:shadow-md hover:border-rose-300 transition-all duration-200 cursor-pointer space-y-3"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <UserX className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 leading-tight">Today Absents</h3>
              <p className="text-[11px] text-slate-400 font-medium">Total people absents today</p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-3xl font-black text-slate-900 tracking-tight">{absentCount}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onNavigate('Attendance & Leave');
              }}
              className="px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1 cursor-pointer border border-slate-200/60"
            >
              <span>Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 pt-1 text-[11px] font-bold">
            <span className="px-1.5 py-0.5 rounded-md bg-rose-50 text-rose-600 font-extrabold flex items-center gap-0.5">
              <TrendingDown className="h-3 w-3" />
              -20%
            </span>
            <span className="text-slate-400 font-medium">vs Yesterday</span>
          </div>
        </div>
      </div>

      {/* Welcome Banner */}
      <div className="rounded-3xl bg-linear-to-r from-blue-700 via-blue-600 to-indigo-700 p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 space-y-3 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[11px] font-bold backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            Executive Workspace Active
          </span>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            Welcome back to HR Workspace, Administrator
          </h1>

          <p className="text-xs sm:text-sm text-blue-100 leading-relaxed font-medium">
            {presentCount} of {totalEmployees} employees present today ({attendanceRate}% attendance). Monthly base payroll of ${totalMonthlyPayroll.toLocaleString()} active across all departments.
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate('Employee Directory')}
              className="rounded-xl bg-white text-blue-700 px-4 py-2 text-xs font-extrabold hover:bg-blue-50 transition shadow-md cursor-pointer"
            >
              Employee Directory ({totalEmployees})
            </button>
            <button
              onClick={() => onNavigate('Attendance & Leave')}
              className="rounded-xl bg-blue-800/60 text-white px-4 py-2 text-xs font-bold hover:bg-blue-800 transition border border-white/20 cursor-pointer"
            >
              Manage Attendance & Leaves
            </button>
          </div>
        </div>
      </div>

      {/* RECHARTS 6-MONTH SALARY AND BONUS TRENDS LINE CHART */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                <TrendingUp className="h-4 w-4" />
              </span>
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                6-Month Salary & Bonus Trends
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Visualizing base monthly disbursements, performance bonuses, and net take-home trends across the organization (Oct 2025 - Mar 2026).
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setActiveMetric('all')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeMetric === 'all'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              All Trends
            </button>
            <button
              onClick={() => setActiveMetric('salary')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeMetric === 'salary'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Base Salary
            </button>
            <button
              onClick={() => setActiveMetric('bonus')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeMetric === 'bonus'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Bonuses
            </button>
          </div>
        </div>

        {/* RECHARTS CANVAS */}
        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={SALARY_TREND_DATA} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={{ stroke: '#e2e8f0' }}
                tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }}
              />
              <YAxis
                tickLine={false}
                axisLine={{ stroke: '#e2e8f0' }}
                tickFormatter={(value) => `$${value / 1000}k`}
                tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ paddingTop: '10px', fontSize: '12px', fontWeight: 'bold' }}
                iconType="circle"
              />

              {(activeMetric === 'all' || activeMetric === 'salary') && (
                <Line
                  type="monotone"
                  dataKey="baseSalary"
                  name="Base Salary ($)"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#2563eb', strokeWidth: 2, stroke: '#ffffff' }}
                  activeDot={{ r: 7, strokeWidth: 0 }}
                />
              )}

              {(activeMetric === 'all' || activeMetric === 'bonus') && (
                <Line
                  type="monotone"
                  dataKey="bonus"
                  name="Performance Bonuses ($)"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#ffffff' }}
                  activeDot={{ r: 7, strokeWidth: 0 }}
                />
              )}

              {activeMetric === 'all' && (
                <Line
                  type="monotone"
                  dataKey="netTakeHome"
                  name="Net Take-Home Disbursed ($)"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={{ r: 3, fill: '#8b5cf6' }}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* CHART METRIC HIGHLIGHT STRIP */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
          <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-blue-600 uppercase">March Base Salary</span>
              <p className="text-sm font-extrabold text-blue-950">$134,600 / mo</p>
            </div>
            <span className="text-[10px] font-extrabold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-md">
              +10.3% vs Oct
            </span>
          </div>

          <div className="p-3 bg-emerald-50/70 border border-emerald-100 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-emerald-600 uppercase">March Bonus Pool</span>
              <p className="text-sm font-extrabold text-emerald-950">$28,500 / mo</p>
            </div>
            <span className="text-[10px] font-extrabold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-md">
              +54% Peak Dec
            </span>
          </div>

          <div className="p-3 bg-purple-50/70 border border-purple-100 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-purple-600 uppercase">6-Mo Net Disbursed</span>
              <p className="text-sm font-extrabold text-purple-950">$749,200 Total</p>
            </div>
            <span className="text-[10px] font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-md">
              100% On-Time
            </span>
          </div>
        </div>
      </div>

      {/* Grid: Quick Actions & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity Stream */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">Recent HR Activity & Approvals</h3>
            <button
              onClick={() => onNavigate('Attendance & Leave')}
              className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 text-amber-700 rounded-lg">
                  <Award className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">March Executive Bonus Review</h4>
                  <p className="text-[11px] text-slate-400">Q1 Sales Commission payout of $12,400 submitted by Sales Team</p>
                </div>
              </div>
              <span className="text-[10px] text-slate-400 font-medium">20m ago</span>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
                  <UserCheck className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Perfect Attendance Bonus Qualification</h4>
                  <p className="text-[11px] text-slate-400">112 employees qualified for +5% monthly bonus multiplier</p>
                </div>
              </div>
              <span className="text-[10px] text-slate-400 font-medium">1h ago</span>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 text-purple-700 rounded-lg">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Form W-2 Tax Filing Package</h4>
                  <p className="text-[11px] text-slate-400">Quarterly tax filing documents prepared for 12 new engineers</p>
                </div>
              </div>
              <span className="text-[10px] text-slate-400 font-medium">3h ago</span>
            </div>
          </div>
        </div>

        {/* Quick Shortcuts */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-extrabold text-slate-900">Management Quick Actions</h3>

          <div className="space-y-2.5 text-xs font-bold">
            <button
              onClick={() => onNavigate('Employee Directory')}
              className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-blue-50 hover:text-blue-600 transition border border-slate-200/80 flex items-center justify-between cursor-pointer"
            >
              <span>+ Add New Employee</span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigate('Attendance & Leave')}
              className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-blue-50 hover:text-blue-600 transition border border-slate-200/80 flex items-center justify-between cursor-pointer"
            >
              <span>Check Pending Leaves</span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigate('Performance')}
              className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-blue-50 hover:text-blue-600 transition border border-slate-200/80 flex items-center justify-between cursor-pointer"
            >
              <span>Award Performance Bonus</span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigate('Reports & Analytics')}
              className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-blue-50 hover:text-blue-600 transition border border-slate-200/80 flex items-center justify-between cursor-pointer"
            >
              <span>Download Payroll Report</span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
