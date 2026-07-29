import React, { useState } from 'react';
import { AttendanceCalendar } from '../AttendanceCalendar';
import {
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  Calendar,
  MapPin,
  UserCheck,
  Shield,
  CreditCard,
  DollarSign,
  AlertCircle,
  FileText,
  Download,
  Plus,
  Minus,
  Award,
  Sparkles,
  CheckCircle2,
  Clock,
  Printer,
  ChevronRight,
  TrendingUp,
  Percent
} from 'lucide-react';

export interface EmployeeDetailedInfo {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  phone: string;
  avatar: string;
  status: 'Active' | 'On Leave' | 'Terminated';
  employmentType: 'Full-time' | 'Contract' | 'Remote';
  joinDate: string;
  tenure: string;
  location: string;
  supervisor: string;
  emergencyContact: {
    name: string;
    phone: string;
    relation: string;
  };
  performanceScore: number;
  bankAccount: string;
  
  // Payroll & Compensation Details
  annualSalary: number;
  monthlyBaseSalary: number;
  totalLeavesTaken: number;
  unpaidLeaves: number;
  bonusAmount: number;
  bonusReason: string;
  healthInsurance: number;
  dentalVisionInsurance: number;
  lifeInsurance: number;
  federalTax: number;
  stateTax: number;
  ficaTax: number;
}

interface EmployeeDetailViewProps {
  employee: EmployeeDetailedInfo;
  onBack: () => void;
  onUpdateEmployee: (updated: EmployeeDetailedInfo) => void;
}

export const EmployeeDetailView: React.FC<EmployeeDetailViewProps> = ({
  employee,
  onBack,
  onUpdateEmployee,
}) => {
  const [unpaidLeaves, setUnpaidLeaves] = useState<number>(employee.unpaidLeaves);
  const [totalLeaves, setTotalLeaves] = useState<number>(employee.totalLeavesTaken);
  const [bonus, setBonus] = useState<number>(employee.bonusAmount);
  const [bonusReason, setBonusReason] = useState<string>(employee.bonusReason);
  const [isEditingBonus, setIsEditingBonus] = useState(false);
  const [showPayslipNotice, setShowPayslipNotice] = useState(false);

  // Math Calculations
  const workingDaysInMonth = 22;
  const dailyRate = Math.round((employee.monthlyBaseSalary / workingDaysInMonth) * 100) / 100;
  const leaveDeduction = Math.round(unpaidLeaves * dailyRate * 100) / 100;
  
  const grossPayable = Math.max(0, employee.monthlyBaseSalary - leaveDeduction + bonus);
  
  const totalInsurance = employee.healthInsurance + employee.dentalVisionInsurance + employee.lifeInsurance;
  
  // Dynamic Tax calculations based on gross
  const taxRatio = employee.annualSalary > 100000 ? 0.26 : 0.20;
  const dynamicTotalTax = Math.round(grossPayable * taxRatio * 100) / 100;
  
  const netTakeHomeSalary = Math.max(0, Math.round((grossPayable - totalInsurance - dynamicTotalTax) * 100) / 100);

  const handleSaveAdjustments = () => {
    onUpdateEmployee({
      ...employee,
      unpaidLeaves,
      totalLeavesTaken: totalLeaves,
      bonusAmount: bonus,
      bonusReason,
    });
    setIsEditingBonus(false);
    setShowPayslipNotice(true);
    setTimeout(() => setShowPayslipNotice(false), 4000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* TOP HEADER NAVIGATION & ACTIONS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer shadow-xs"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Directory</span>
          </button>
          <div className="h-4 w-px bg-slate-300" />
          <span className="text-xs font-extrabold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100">
            Employee Master Profile & Payslip Engine
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              alert(`Exporting official PDF Payslip for ${employee.name} (March 2025)...`);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-bold transition cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Profile</span>
          </button>
          <button
            onClick={() => {
              alert(`Generated PDF Payslip for ${employee.name}. Downloading...`);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-xs font-bold shadow-md shadow-blue-500/20 transition cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Payslip</span>
          </button>
        </div>
      </div>

      {showPayslipNotice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs font-bold text-emerald-800 animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Payroll Adjustments Saved! Net Salary dynamically re-calculated to ${netTakeHomeSalary.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
          </div>
          <button onClick={() => setShowPayslipNotice(false)} className="text-emerald-600 hover:text-emerald-900">
            ✕
          </button>
        </div>
      )}

      {/* TOP 50%: PHOTO & PERSONAL / CORPORATE DETAILS */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT PORTION: LARGE PHOTO & PRIMARY TAGS (4/12 cols) */}
          <div className="lg:col-span-4 flex flex-col items-center text-center p-5 rounded-2xl bg-gradient-to-b from-slate-50 to-blue-50/30 border border-slate-100 space-y-4">
            <div className="relative">
              <img
                src={employee.avatar}
                alt={employee.name}
                className="h-44 w-44 sm:h-48 sm:w-48 rounded-2xl object-cover ring-4 ring-white shadow-lg border border-slate-200"
              />
              <span
                className={`absolute bottom-2 right-2 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide border shadow-xs ${
                  employee.status === 'Active'
                    ? 'bg-emerald-500 text-white border-emerald-400'
                    : 'bg-amber-500 text-white border-amber-400'
                }`}
              >
                {employee.status}
              </span>
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                {employee.name}
              </h2>
              <p className="text-xs font-bold text-blue-600 mt-0.5">
                {employee.role}
              </p>
              <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                {employee.department} Department
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-[11px] font-bold text-slate-700 shadow-2xs">
                ID: {employee.id}
              </span>
              <span className="px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200 text-[11px] font-bold text-blue-700">
                {employee.employmentType}
              </span>
            </div>

            {/* Quick Contact Bar */}
            <div className="w-full pt-2 border-t border-slate-200/60 flex items-center justify-center gap-2">
              <a
                href={`mailto:${employee.email}`}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 text-xs font-semibold text-slate-700 transition"
              >
                <Mail className="h-3.5 w-3.5 text-blue-500" />
                <span>Email</span>
              </a>
              <a
                href={`tel:${employee.phone}`}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 text-xs font-semibold text-slate-700 transition"
              >
                <Phone className="h-3.5 w-3.5 text-emerald-500" />
                <span>Call</span>
              </a>
            </div>
          </div>

          {/* RIGHT PORTION: DETAILED EMPLOYEE INFORMATION (8/12 cols) */}
          <div className="lg:col-span-8 space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-blue-600" />
                  Corporate & Personal Information
                </h3>
                <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                  Performance: ★ {employee.performanceScore} / 5.0
                </span>
              </div>

              {/* Grid of Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-4 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="text-slate-400 font-semibold flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-slate-400" /> Corporate Email
                  </div>
                  <div className="font-bold text-slate-900 truncate">{employee.email}</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="text-slate-400 font-semibold flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-slate-400" /> Phone Contact
                  </div>
                  <div className="font-bold text-slate-900">{employee.phone}</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="text-slate-400 font-semibold flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" /> Work Location
                  </div>
                  <div className="font-bold text-slate-900">{employee.location}</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="text-slate-400 font-semibold flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" /> Date of Joining
                  </div>
                  <div className="font-bold text-slate-900">{employee.joinDate} ({employee.tenure})</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="text-slate-400 font-semibold flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-slate-400" /> Reporting Supervisor
                  </div>
                  <div className="font-bold text-slate-900">{employee.supervisor}</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="text-slate-400 font-semibold flex items-center gap-1.5">
                    <CreditCard className="h-3.5 w-3.5 text-slate-400" /> Direct Deposit Account
                  </div>
                  <div className="font-bold text-slate-900">{employee.bankAccount}</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1 sm:col-span-2">
                  <div className="text-slate-400 font-semibold flex items-center gap-1.5">
                    <Shield className="h-3.5 w-3.5 text-slate-400" /> Emergency Contact
                  </div>
                  <div className="font-bold text-slate-900">
                    {employee.emergencyContact.name} ({employee.emergencyContact.relation}) — <span className="text-blue-600">{employee.emergencyContact.phone}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stat Summary Strip */}
            <div className="p-3.5 rounded-xl bg-blue-50/80 border border-blue-100 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-600" />
                <span className="font-bold text-blue-950">Annual CTC Package:</span>
                <span className="font-extrabold text-blue-900 text-sm">${employee.annualSalary.toLocaleString()} / year</span>
              </div>
              <div className="text-slate-600 font-semibold">
                Monthly Gross: <strong className="text-slate-900">${employee.monthlyBaseSalary.toLocaleString()}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* VISUAL ATTENDANCE HISTORY CALENDAR */}
      <AttendanceCalendar
        employeeId={employee.id}
        employeeName={employee.name}
        unpaidLeavesCount={unpaidLeaves}
        totalLeavesCount={totalLeaves}
      />

      {/* LOWER 50%: FINANCIAL SALARY BREAKDOWN, LEAVES, DEDUCTIONS, BONUSES & NET TAKE-HOME */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-emerald-600" />
              Monthly Payroll Compensation Breakdown (March 2025)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Live DBMS salary ledger detailing base pay, unpaid leave penalties, bonus incentives, insurance benefits, and taxes.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditingBonus(!isEditingBonus)}
              className="px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold hover:bg-blue-100 transition cursor-pointer"
            >
              {isEditingBonus ? 'Close Adjuster' : 'Adjust Leaves & Bonus'}
            </button>
          </div>
        </div>

        {/* INTERACTIVE ADJUSTER PANEL IF TOGGLED */}
        {isEditingBonus && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 animate-in fade-in">
            <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wide">
              Adjust Monthly Attendance & Bonus Override
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-slate-600 font-bold mb-1">Total Leaves Taken</label>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (totalLeaves > 0) {
                        setTotalLeaves(totalLeaves - 1);
                        if (unpaidLeaves > totalLeaves - 1) setUnpaidLeaves(Math.max(0, totalLeaves - 1));
                      }
                    }}
                    className="h-8 w-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="font-extrabold text-slate-900 text-sm px-2">{totalLeaves} Days</span>
                  <button
                    onClick={() => setTotalLeaves(totalLeaves + 1)}
                    className="h-8 w-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Unpaid Deductible Leaves</label>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setUnpaidLeaves(Math.max(0, unpaidLeaves - 1))}
                    className="h-8 w-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="font-extrabold text-rose-600 text-sm px-2">{unpaidLeaves} Days</span>
                  <button
                    onClick={() => setUnpaidLeaves(unpaidLeaves + 1)}
                    className="h-8 w-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    +
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">Daily rate: ${dailyRate}/day</p>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Performance Bonus ($)</label>
                <input
                  type="number"
                  value={bonus}
                  onChange={(e) => setBonus(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-slate-200 bg-white p-2 text-slate-900 font-bold focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={handleSaveAdjustments}
                className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-xs cursor-pointer"
              >
                Apply & Recalculate Payroll
              </button>
            </div>
          </div>
        )}

        {/* 4-GRID FINANCIAL BREAKDOWN LEDGER */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {/* CARD 1: BASE SALARY & GROSS */}
          <div className="p-4 rounded-xl border border-slate-200/90 bg-slate-50/60 space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
              <span className="font-extrabold text-slate-700 uppercase tracking-wide text-[11px] flex items-center gap-1.5">
                <DollarSign className="h-3.5 w-3.5 text-blue-600" /> Base Pay Rate
              </span>
              <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                {workingDaysInMonth} Days/mo
              </span>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-slate-500">
                <span>Monthly Base:</span>
                <span className="font-bold text-slate-900">${employee.monthlyBaseSalary.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Daily Wage Rate:</span>
                <span className="font-bold text-slate-800">${dailyRate.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Pay Frequency:</span>
                <span className="font-semibold text-slate-700">Monthly</span>
              </div>
            </div>
          </div>

          {/* CARD 2: LEAVES & SALARY DEDUCTED */}
          <div className="p-4 rounded-xl border border-rose-200/80 bg-rose-50/30 space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-rose-200/60">
              <span className="font-extrabold text-rose-800 uppercase tracking-wide text-[11px] flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-rose-600" /> Leaves & Deductions
              </span>
              <span className="text-[10px] font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full">
                {totalLeaves} Total Leaves
              </span>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-slate-600">
                <span>Paid Allowance:</span>
                <span className="font-bold text-emerald-600">{totalLeaves - unpaidLeaves} Days</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Unpaid Absence:</span>
                <span className="font-extrabold text-rose-600">{unpaidLeaves} Days</span>
              </div>
              <div className="flex justify-between text-rose-900 font-extrabold pt-1 border-t border-rose-200/40">
                <span>Leave Deduction:</span>
                <span>-${leaveDeduction.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* CARD 3: BONUSES & INCENTIVES */}
          <div className="p-4 rounded-xl border border-emerald-200/80 bg-emerald-50/30 space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-emerald-200/60">
              <span className="font-extrabold text-emerald-800 uppercase tracking-wide text-[11px] flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5 text-emerald-600" /> Bonus & Additions
              </span>
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                Merit Pay
              </span>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-slate-600">
                <span>Merit Bonus:</span>
                <span className="font-bold text-emerald-700">+${bonus.toLocaleString()}</span>
              </div>
              <div className="text-[10px] text-slate-500 truncate" title={bonusReason}>
                Reason: {bonusReason}
              </div>
              <div className="flex justify-between text-emerald-900 font-extrabold pt-1 border-t border-emerald-200/40">
                <span>Total Gross Pay:</span>
                <span>${grossPayable.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>

          {/* CARD 4: INSURANCE & TAX WITHHOLDINGS */}
          <div className="p-4 rounded-xl border border-amber-200/80 bg-amber-50/30 space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-amber-200/60">
              <span className="font-extrabold text-amber-800 uppercase tracking-wide text-[11px] flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-amber-600" /> Insurance & Taxes
              </span>
              <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                W-2 Statutory
              </span>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-slate-600">
                <span>Group Health Ins:</span>
                <span className="font-bold text-slate-800">-${employee.healthInsurance}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Dental & Life:</span>
                <span className="font-bold text-slate-800">-${employee.dentalVisionInsurance + employee.lifeInsurance}</span>
              </div>
              <div className="flex justify-between text-amber-900 font-extrabold pt-1 border-t border-amber-200/40">
                <span>Income Taxes (Fed+State):</span>
                <span>-${dynamicTotalTax.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* DETAILED LEDGER TABLE FOR ALL DEDUCTIONS & EARNINGS */}
        <div className="rounded-xl border border-slate-200 overflow-hidden text-xs">
          <table className="w-full text-left">
            <thead className="bg-slate-100/80 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-4">Line Item Category</th>
                <th className="py-2.5 px-4">Description</th>
                <th className="py-2.5 px-4 text-center">Type</th>
                <th className="py-2.5 px-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-2.5 px-4 font-bold text-slate-900">Base Contract Wage</td>
                <td className="py-2.5 px-4">Standard monthly base salary rate</td>
                <td className="py-2.5 px-4 text-center">
                  <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold">Earning</span>
                </td>
                <td className="py-2.5 px-4 text-right font-bold text-slate-900">+${employee.monthlyBaseSalary.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              </tr>
              {unpaidLeaves > 0 && (
                <tr className="bg-rose-50/20">
                  <td className="py-2.5 px-4 font-bold text-rose-900">Unpaid Leave Penalty</td>
                  <td className="py-2.5 px-4 text-rose-700">{unpaidLeaves} unexcused/unpaid leave days deducted @ ${dailyRate}/day</td>
                  <td className="py-2.5 px-4 text-center">
                    <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold">Deduction</span>
                  </td>
                  <td className="py-2.5 px-4 text-right font-bold text-rose-600">-${leaveDeduction.toFixed(2)}</td>
                </tr>
              )}
              {bonus > 0 && (
                <tr className="bg-emerald-50/20">
                  <td className="py-2.5 px-4 font-bold text-emerald-900">Performance Incentive</td>
                  <td className="py-2.5 px-4 text-emerald-700">{bonusReason}</td>
                  <td className="py-2.5 px-4 text-center">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">Earning</span>
                  </td>
                  <td className="py-2.5 px-4 text-right font-bold text-emerald-600">+${bonus.toLocaleString()}</td>
                </tr>
              )}
              <tr>
                <td className="py-2.5 px-4 font-bold text-slate-900">Health & Medical Insurance</td>
                <td className="py-2.5 px-4">Corporate group health policy coverage</td>
                <td className="py-2.5 px-4 text-center">
                  <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-bold">Benefit</span>
                </td>
                <td className="py-2.5 px-4 text-right font-semibold text-slate-700">-${employee.healthInsurance.toFixed(2)}</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-bold text-slate-900">Dental, Vision & Life Insurance</td>
                <td className="py-2.5 px-4">Comprehensive wellness and life coverage</td>
                <td className="py-2.5 px-4 text-center">
                  <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-bold">Benefit</span>
                </td>
                <td className="py-2.5 px-4 text-right font-semibold text-slate-700">-${(employee.dentalVisionInsurance + employee.lifeInsurance).toFixed(2)}</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-bold text-slate-900">Federal & State Tax Withholding</td>
                <td className="py-2.5 px-4">Statutory payroll tax withholding (Estimated W-2)</td>
                <td className="py-2.5 px-4 text-center">
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">Tax</span>
                </td>
                <td className="py-2.5 px-4 text-right font-semibold text-slate-700">-${dynamicTotalTax.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* FINAL TOTAL NET TAKE-HOME SALARY CALLOUT CARD */}
        <div className="rounded-2xl bg-gradient-to-r from-blue-700 via-blue-800 to-indigo-900 p-6 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-500/40 text-blue-100 border border-blue-400/40 font-extrabold text-[10px] uppercase tracking-wider">
                Final Net Take-Home Salary
              </span>
              <span className="text-xs text-blue-200 font-medium">March 31, 2025 Pay Period</span>
            </div>

            <div className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              ${netTakeHomeSalary.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>

            <p className="text-xs text-blue-200 max-w-xl">
              Calculated as Gross Earnings (${grossPayable.toLocaleString()}) minus Total Deductions (${(totalInsurance + dynamicTotalTax).toFixed(2)}). Scheduled for direct deposit into {employee.bankAccount}.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto shrink-0">
            <button
              onClick={() => {
                alert(`Payslip for ${employee.name} approved and sent to finance! Net Payout: $${netTakeHomeSalary}`);
              }}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white text-blue-900 font-extrabold text-xs shadow-lg hover:bg-blue-50 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Approve & Release Pay</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
