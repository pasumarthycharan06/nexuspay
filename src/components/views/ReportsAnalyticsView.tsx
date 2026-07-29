import React from 'react';
import {
  BarChart3,
  TrendingUp,
  Download,
  DollarSign,
  Users,
  Building2,
  Calendar,
  PieChart,
  FileSpreadsheet,
  FileText
} from 'lucide-react';

export const ReportsAnalyticsView: React.FC = () => {
  const handleExportCSV = (reportName: string) => {
    alert(`Exporting ${reportName} in CSV format... Download starting.`);
  };

  const handleExportPDF = (reportName: string) => {
    alert(`Generating high-resolution PDF for ${reportName}...`);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-slate-900 tracking-tight">
            Reports & Executive Analytics
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit headcount costs, bonus distributions, tax compliance metrics, and monthly growth trends.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExportCSV('Q1 Corporate HR & Payroll Summary')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 transition cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => handleExportPDF('Q1 HR Audit Report')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 transition cursor-pointer"
          >
            <FileText className="h-4 w-4" />
            <span>Export PDF Report</span>
          </button>
        </div>
      </div>

      {/* Main Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Department Expense Breakdown */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">Department Cost Share</h3>
            <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-md">Q1 2025</span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between font-semibold text-slate-800 mb-1">
                <span>Engineering</span>
                <span>$48,500 (42%)</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-blue-600 h-full w-[42%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold text-slate-800 mb-1">
                <span>Sales & Marketing</span>
                <span>$32,100 (28%)</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full w-[28%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold text-slate-800 mb-1">
                <span>Finance & Legal</span>
                <span>$21,400 (18%)</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-purple-500 h-full w-[18%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold text-slate-800 mb-1">
                <span>Operations & HR</span>
                <span>$14,200 (12%)</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full w-[12%]" />
              </div>
            </div>
          </div>
        </div>

        {/* Bonus vs Base Salary Trend */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">Base Salary vs. Bonus Allocation</h3>
            <span className="text-[10px] bg-blue-50 text-blue-600 font-bold px-2 py-0.5 rounded-md">+12.4% YoY</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between">
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase">Monthly Base Payroll</div>
                <div className="text-base font-extrabold text-slate-900">$116,200</div>
              </div>
              <DollarSign className="h-6 w-6 text-slate-400" />
            </div>

            <div className="p-3 bg-blue-50/50 rounded-xl flex items-center justify-between border border-blue-100">
              <div>
                <div className="text-[10px] text-blue-600 font-bold uppercase">Monthly Bonus & Commissions</div>
                <div className="text-base font-extrabold text-blue-600">$18,400</div>
              </div>
              <TrendingUp className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        {/* Key Ratios */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-extrabold text-slate-900">HR Health Metrics</h3>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl">
              <span className="font-semibold text-slate-700">Employee Turnover Rate</span>
              <span className="font-bold text-emerald-600">1.8% (Industry low)</span>
            </div>
            <div className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl">
              <span className="font-semibold text-slate-700">Average Tenure</span>
              <span className="font-bold text-slate-900">3.4 Years</span>
            </div>
            <div className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl">
              <span className="font-semibold text-slate-700">Offer Acceptance Rate</span>
              <span className="font-bold text-blue-600">92.5%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
