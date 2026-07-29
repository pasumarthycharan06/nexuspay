import React, { useMemo, useState } from 'react';
import { INDIAN_EMPLOYEES_DATA } from '../../data/indianEmployees';
import {
  DollarSign,
  UserCheck,
  Download,
  Plus,
  ChevronDown,
  Search,
  CheckCircle2,
  ShieldCheck,
  AlertTriangle,
  X,
  Landmark,
  Percent,
  CreditCard,
  Printer,
  Eye,
  History,
  PauseCircle,
  ClipboardCheck,
  Building2,
  Receipt,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Legend,
} from 'recharts';

// ────────────────────────────────────────────────────────────────────────────
// TYPES
// ────────────────────────────────────────────────────────────────────────────

type PayrollStatus = 'Draft' | 'Pending Sanction' | 'Sanctioned' | 'On Hold' | 'Paid';

interface PayrollEntry {
  id: string;
  empId: string;
  name: string;
  role: string;
  avatar: string;
  department: string;
  location: string;
  employmentType: string;

  // Attendance (pulled in from this cycle's attendance ledger)
  workingDays: number;
  presentDays: number;
  unpaidLeaveDays: number;
  overtimeHours: number;
  attendanceRate: number;

  // Earnings
  monthlyBase: number;
  dailyRate: number;
  leaveDeduction: number;
  overtimePay: number;
  bonus: number;
  grossPay: number;

  // Deductions / Taxes
  incomeTax: number; // TDS, slab based
  professionalTax: number;
  employeePF: number; // Provident Fund - employee contribution
  employerPF: number; // Provident Fund - employer contribution (informational, not deducted)
  healthInsurance: number;
  dentalVisionInsurance: number;
  lifeInsurance: number;
  totalDeductions: number;

  netPay: number;

  status: PayrollStatus;
  payDate: string | null;
}

interface AuditLogEntry {
  id: string;
  action: 'Sanctioned' | 'Paid' | 'On Hold' | 'Reverted';
  target: string;
  approver: string;
  note: string;
  timestamp: string;
}

// ────────────────────────────────────────────────────────────────────────────
// TAX HELPERS (simplified slab-based income tax for realistic estimation)
// ────────────────────────────────────────────────────────────────────────────

const INCOME_TAX_SLABS = [
  { upto: 300000, rate: 0 },
  { upto: 600000, rate: 0.05 },
  { upto: 900000, rate: 0.10 },
  { upto: 1200000, rate: 0.15 },
  { upto: 1500000, rate: 0.20 },
  { upto: Infinity, rate: 0.30 },
];

function computeAnnualIncomeTax(annualIncome: number): number {
  let tax = 0;
  let prev = 0;
  for (const slab of INCOME_TAX_SLABS) {
    if (annualIncome > prev) {
      const taxable = Math.min(annualIncome, slab.upto) - prev;
      tax += taxable * slab.rate;
      prev = slab.upto;
    } else {
      break;
    }
  }
  return tax;
}

const WORKING_DAYS = 22;
const PROFESSIONAL_TAX = 20;
const HEALTH_INSURANCE = 280;
const DENTAL_VISION_INSURANCE = 40;
const LIFE_INSURANCE = 30;

function buildPayrollEntries(): PayrollEntry[] {
  return INDIAN_EMPLOYEES_DATA.map((emp, idx) => {
    const numId = parseInt(emp.id.replace(/\D/g, ''), 10) || idx;
    const annualSalary = parseFloat(emp.baseSalary.replace(/[^0-9.]/g, '')) || 80000;
    const monthlyBase = Math.round(annualSalary / 12);
    const dailyRate = Math.round((monthlyBase / WORKING_DAYS) * 100) / 100;

    const unpaidLeaveDays = emp.status === 'Terminated' ? 0 : numId % 3; // 0,1,2
    const presentDays = Math.max(0, WORKING_DAYS - unpaidLeaveDays - (numId % 2));
    const overtimeHours = numId % 4 === 0 ? 0 : (numId % 4) * 2; // 0,2,4,6
    const attendanceRate = Math.round((presentDays / WORKING_DAYS) * 100);

    const leaveDeduction = Math.round(unpaidLeaveDays * dailyRate * 100) / 100;
    const overtimeRate = Math.round(((dailyRate / 8) * 1.5) * 100) / 100;
    const overtimePay = Math.round(overtimeHours * overtimeRate * 100) / 100;

    const bonusRateNum = parseFloat(emp.bonusRate.replace(/[^0-9.]/g, '')) || 10;
    const bonus = Math.round((monthlyBase * bonusRateNum) / 100);

    const earnedBase = Math.max(0, monthlyBase - leaveDeduction);
    const grossPay = Math.round((earnedBase + bonus + overtimePay) * 100) / 100;

    const annualIncomeTax = computeAnnualIncomeTax(grossPay * 12);
    const incomeTax = Math.round(annualIncomeTax / 12);

    const employeePF = Math.round(monthlyBase * 0.12);
    const employerPF = employeePF; // matching employer contribution, not deducted from net pay

    const totalDeductions =
      incomeTax + PROFESSIONAL_TAX + employeePF + HEALTH_INSURANCE + DENTAL_VISION_INSURANCE + LIFE_INSURANCE;

    const netPay = Math.max(0, Math.round((grossPay - totalDeductions) * 100) / 100);

    // Deterministic, realistic distribution of cycle statuses
    let status: PayrollStatus;
    let payDate: string | null = null;
    if (emp.status === 'Terminated') {
      status = 'On Hold';
    } else if (numId % 13 === 0) {
      status = 'Draft';
    } else if (numId % 5 === 0) {
      status = 'Sanctioned';
    } else if (numId % 4 === 0) {
      status = 'Paid';
      payDate = 'Feb 28, 2026';
    } else {
      status = 'Pending Sanction';
    }

    return {
      id: `PR-${emp.id}`,
      empId: emp.id,
      name: emp.name,
      role: emp.role,
      avatar: emp.avatar,
      department: emp.department,
      location: emp.location,
      employmentType: emp.employmentType,

      workingDays: WORKING_DAYS,
      presentDays,
      unpaidLeaveDays,
      overtimeHours,
      attendanceRate,

      monthlyBase,
      dailyRate,
      leaveDeduction,
      overtimePay,
      bonus,
      grossPay,

      incomeTax,
      professionalTax: PROFESSIONAL_TAX,
      employeePF,
      employerPF,
      healthInsurance: HEALTH_INSURANCE,
      dentalVisionInsurance: DENTAL_VISION_INSURANCE,
      lifeInsurance: LIFE_INSURANCE,
      totalDeductions,

      netPay,
      status,
      payDate,
    };
  });
}

const STATUS_STYLES: Record<PayrollStatus, string> = {
  Draft: 'bg-slate-100 text-slate-600 border-slate-200',
  'Pending Sanction': 'bg-amber-50 text-amber-700 border-amber-200',
  Sanctioned: 'bg-blue-50 text-blue-700 border-blue-200',
  'On Hold': 'bg-rose-50 text-rose-700 border-rose-200',
  Paid: 'bg-emerald-50 text-emerald-600 border-emerald-200',
};

const DEPARTMENTS = ['All', 'Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations'];

function fmt(n: number): string {
  return `$${Math.round(n).toLocaleString()}`;
}

// ────────────────────────────────────────────────────────────────────────────
// COMPONENT
// ────────────────────────────────────────────────────────────────────────────

export const PayrollView: React.FC = () => {
  const [entries, setEntries] = useState<PayrollEntry[]>(() => buildPayrollEntries());
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>([
    {
      id: 'LOG-001',
      action: 'Sanctioned',
      target: 'February 2026 Payroll Cycle (48 employees)',
      approver: 'Rami Malek (CFO)',
      note: 'Reviewed against attendance ledger and tax filings. Approved for disbursement.',
      timestamp: 'Feb 27, 2026 · 4:12 PM',
    },
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | PayrollStatus>('All');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [payslipEntry, setPayslipEntry] = useState<PayrollEntry | null>(null);
  const [sanctionTarget, setSanctionTarget] = useState<'bulk' | PayrollEntry | null>(null);
  const [approverName, setApproverName] = useState('Rami Malek (CFO)');
  const [sanctionNote, setSanctionNote] = useState('');

  const [holdTarget, setHoldTarget] = useState<PayrollEntry | null>(null);
  const [holdReason, setHoldReason] = useState('');

  const [showAddModal, setShowAddModal] = useState(false);
  const [showAuditTrail, setShowAuditTrail] = useState(false);

  // New manual entry form
  const [newName, setNewName] = useState('');
  const [newDept, setNewDept] = useState('Engineering');
  const [newBase, setNewBase] = useState('90000');
  const [newBonus, setNewBonus] = useState('9000');

  // ── Derived data ──────────────────────────────────────────────────────
  const filteredEntries = useMemo(() => {
    return entries.filter((e) => {
      const matchesSearch =
        e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.empId.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDept = deptFilter === 'All' || e.department === deptFilter;
      const matchesStatus = statusFilter === 'All' || e.status === statusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [entries, searchQuery, deptFilter, statusFilter]);

  const totals = useMemo(() => {
    const totalGross = entries.reduce((acc, e) => acc + e.grossPay, 0);
    const totalDeductions = entries.reduce((acc, e) => acc + e.totalDeductions, 0);
    const totalNet = entries.reduce((acc, e) => acc + e.netPay, 0);
    const totalTaxOnly = entries.reduce((acc, e) => acc + e.incomeTax + e.professionalTax, 0);
    const totalPF = entries.reduce((acc, e) => acc + e.employeePF + e.employerPF, 0);
    const pendingSanction = entries.filter((e) => e.status === 'Pending Sanction').length;
    const sanctioned = entries.filter((e) => e.status === 'Sanctioned').length;
    const paid = entries.filter((e) => e.status === 'Paid').length;
    const onHold = entries.filter((e) => e.status === 'On Hold').length;
    return { totalGross, totalDeductions, totalNet, totalTaxOnly, totalPF, pendingSanction, sanctioned, paid, onHold };
  }, [entries]);

  const deptChartData = useMemo(() => {
    const byDept: Record<string, { department: string; gross: number; net: number }> = {};
    entries.forEach((e) => {
      if (!byDept[e.department]) byDept[e.department] = { department: e.department, gross: 0, net: 0 };
      byDept[e.department].gross += e.grossPay;
      byDept[e.department].net += e.netPay;
    });
    return Object.values(byDept);
  }, [entries]);

  const trendData = [
    { month: 'Oct', net: Math.round(totals.totalNet * 0.9) },
    { month: 'Nov', net: Math.round(totals.totalNet * 0.94) },
    { month: 'Dec', net: Math.round(totals.totalNet * 1.05) },
    { month: 'Jan', net: Math.round(totals.totalNet * 0.98) },
    { month: 'Feb', net: Math.round(totals.totalNet * 1.0) },
    { month: 'Mar', net: Math.round(totals.totalNet) },
  ];

  // ── Actions ───────────────────────────────────────────────────────────
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllPending = () => {
    const pendingIds = filteredEntries.filter((e) => e.status === 'Pending Sanction').map((e) => e.id);
    setSelectedIds(new Set(pendingIds));
  };

  const clearSelection = () => setSelectedIds(new Set());

  const openBulkSanction = () => {
    if (selectedIds.size === 0) return;
    setSanctionTarget('bulk');
    setSanctionNote('');
  };

  const confirmSanction = () => {
    if (!sanctionTarget) return;
    const isBulk = sanctionTarget === 'bulk';
    const targetIds = isBulk ? selectedIds : new Set([sanctionTarget.id]);

    setEntries((prev) =>
      prev.map((e) => (targetIds.has(e.id) && e.status === 'Pending Sanction' ? { ...e, status: 'Sanctioned' } : e))
    );

    const label = isBulk
      ? `${targetIds.size} employee${targetIds.size === 1 ? '' : 's'} (bulk sanction)`
      : (sanctionTarget as PayrollEntry).name;

    setAuditLog((prev) => [
      {
        id: `LOG-${prev.length + 1}`.padStart(7, '0'),
        action: 'Sanctioned',
        target: label,
        approver: approverName || 'Unnamed Approver',
        note: sanctionNote || 'Approved for disbursement after payroll review.',
        timestamp: 'Just now',
      },
      ...prev,
    ]);

    setSanctionTarget(null);
    setSanctionNote('');
    if (isBulk) clearSelection();
  };

  const markAsPaid = (entry: PayrollEntry) => {
    setEntries((prev) =>
      prev.map((e) => (e.id === entry.id ? { ...e, status: 'Paid', payDate: 'Mar 31, 2026' } : e))
    );
    setAuditLog((prev) => [
      {
        id: `LOG-${prev.length + 1}`.padStart(7, '0'),
        action: 'Paid',
        target: entry.name,
        approver: 'Payroll System',
        note: `Net pay of ${fmt(entry.netPay)} disbursed to registered bank account.`,
        timestamp: 'Just now',
      },
      ...prev,
    ]);
  };

  const confirmHold = () => {
    if (!holdTarget) return;
    setEntries((prev) => prev.map((e) => (e.id === holdTarget.id ? { ...e, status: 'On Hold' } : e)));
    setAuditLog((prev) => [
      {
        id: `LOG-${prev.length + 1}`.padStart(7, '0'),
        action: 'On Hold',
        target: holdTarget.name,
        approver: approverName || 'Unnamed Approver',
        note: holdReason || 'Payroll placed on hold pending review.',
        timestamp: 'Just now',
      },
      ...prev,
    ]);
    setHoldTarget(null);
    setHoldReason('');
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;
    const base = parseFloat(newBase) || 0;
    const bonusVal = parseFloat(newBonus) || 0;
    const monthlyBase = Math.round(base / 12);
    const dailyRate = Math.round((monthlyBase / WORKING_DAYS) * 100) / 100;
    const grossPay = monthlyBase + bonusVal;
    const incomeTax = Math.round(computeAnnualIncomeTax(grossPay * 12) / 12);
    const employeePF = Math.round(monthlyBase * 0.12);
    const totalDeductions =
      incomeTax + PROFESSIONAL_TAX + employeePF + HEALTH_INSURANCE + DENTAL_VISION_INSURANCE + LIFE_INSURANCE;
    const netPay = Math.max(0, grossPay - totalDeductions);

    const newEntry: PayrollEntry = {
      id: `PR-NEW-${entries.length + 1}`,
      empId: `EMP-NEW${entries.length + 1}`,
      name: newName,
      role: 'Team Member',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      department: newDept,
      location: 'Remote',
      employmentType: 'Full-time',
      workingDays: WORKING_DAYS,
      presentDays: WORKING_DAYS,
      unpaidLeaveDays: 0,
      overtimeHours: 0,
      attendanceRate: 100,
      monthlyBase,
      dailyRate,
      leaveDeduction: 0,
      overtimePay: 0,
      bonus: bonusVal,
      grossPay,
      incomeTax,
      professionalTax: PROFESSIONAL_TAX,
      employeePF,
      employerPF: employeePF,
      healthInsurance: HEALTH_INSURANCE,
      dentalVisionInsurance: DENTAL_VISION_INSURANCE,
      lifeInsurance: LIFE_INSURANCE,
      totalDeductions,
      netPay,
      status: 'Pending Sanction',
      payDate: null,
    };

    setEntries([newEntry, ...entries]);
    setNewName('');
    setShowAddModal(false);
  };

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-slate-900 tracking-tight">Payroll Overview</h1>
          <p className="text-xs text-slate-500 mt-1">
            {entries.length} employees on payroll · March 2026 cycle
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
          <button className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-slate-700 shadow-sm hover:bg-slate-50 transition cursor-pointer">
            <span>📅 27 Feb - 27 Mar 2026</span>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          <button
            onClick={() => setShowAuditTrail(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-slate-700 shadow-sm hover:bg-slate-50 transition cursor-pointer"
          >
            <History className="h-3.5 w-3.5" />
            <span>Sanction History</span>
          </button>

          <button
            onClick={() => alert('Exporting full payroll register (CSV & PDF) including tax breakdowns...')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-slate-700 shadow-sm hover:bg-slate-50 transition cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Payroll</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 transition cursor-pointer font-bold"
          >
            <Plus className="h-3.5 w-3.5 stroke-[3]" />
            <span>Add Entry</span>
          </button>
        </div>
      </div>

      {/* SANCTION NOTICE BANNER */}
      {totals.pendingSanction > 0 && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center gap-3 shadow-xs">
          <div className="flex items-center gap-3 flex-1">
            <div className="grid h-7 w-7 place-items-center rounded-full bg-amber-500 text-white shrink-0">
              <AlertTriangle className="h-3.5 w-3.5" />
            </div>
            <div className="leading-relaxed text-slate-700">
              <span className="font-bold text-slate-900">Payroll sanction required.</span>{' '}
              <span className="font-bold">{totals.pendingSanction} employee{totals.pendingSanction === 1 ? '' : 's'}</span> awaiting approval before disbursement can be processed for this cycle.
            </div>
          </div>
          <button
            onClick={() => {
              selectAllPending();
              setSanctionTarget('bulk');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-white font-bold shadow-xs hover:bg-amber-600 transition cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Sanction All Pending
          </button>
        </div>
      )}

      {/* KEY METRICS ROW */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-100 gap-6 md:gap-0">
        <div className="md:pr-6 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <DollarSign className="h-3.5 w-3.5 text-slate-400" />
            <span>Total Gross Payroll</span>
          </div>
          <div className="text-2xl sm:text-[30px] font-extrabold text-slate-900 tracking-tight leading-none pt-1">
            {fmt(totals.totalGross)}
          </div>
          <div className="text-xs font-medium pt-1 text-slate-400">Base + bonus + overtime</div>
        </div>

        <div className="pt-6 md:pt-0 md:px-6 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <Landmark className="h-3.5 w-3.5 text-rose-500" />
            <span>Taxes & Deductions</span>
          </div>
          <div className="text-2xl sm:text-[30px] font-extrabold text-rose-600 tracking-tight leading-none pt-1">
            {fmt(totals.totalDeductions)}
          </div>
          <div className="text-xs font-medium pt-1 text-slate-400">
            {fmt(totals.totalTaxOnly)} tax · {fmt(totals.totalPF)} PF
          </div>
        </div>

        <div className="pt-6 md:pt-0 md:px-6 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <UserCheck className="h-3.5 w-3.5 text-emerald-500" />
            <span>Total Net Payable</span>
          </div>
          <div className="text-2xl sm:text-[30px] font-extrabold text-emerald-600 tracking-tight leading-none pt-1">
            {fmt(totals.totalNet)}
          </div>
          <div className="text-xs font-medium pt-1 text-slate-400">{totals.paid} of {entries.length} paid</div>
        </div>

        <div className="pt-6 md:pt-0 md:pl-6 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <ClipboardCheck className="h-3.5 w-3.5 text-amber-500" />
            <span>Sanction Status</span>
          </div>
          <div className="text-2xl sm:text-[30px] font-extrabold text-amber-600 tracking-tight leading-none pt-1">
            {totals.pendingSanction}
          </div>
          <div className="text-xs font-medium pt-1 text-slate-400">
            {totals.sanctioned} sanctioned · {totals.onHold} on hold
          </div>
        </div>
      </div>

      {/* ANALYTICS CHARTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CHART 1: MONTHLY NET PAYROLL TREND */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Monthly Net Payroll Trend</h2>
            <span className="text-[11px] font-semibold text-slate-400">Last 6 months</span>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="netGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip formatter={(v: number) => fmt(v)} />
                <Area type="monotone" dataKey="net" stroke="#3b82f6" strokeWidth={3} fill="url(#netGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 2: PAYROLL DISTRIBUTION BY DEPARTMENT */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Payroll by Department (Gross vs Net)</h2>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="department" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip formatter={(v: number) => fmt(v)} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="gross" name="Gross" fill="#bfdbfe" radius={[6, 6, 0, 0]} />
                <Bar dataKey="net" name="Net" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* PAYROLL REGISTER TABLE */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-base font-bold text-slate-900">Payroll Register</h2>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="relative w-48 sm:w-64">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search employee or ID"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 focus:bg-white focus:border-blue-600 focus:outline-none"
              />
            </div>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 focus:outline-none cursor-pointer font-medium"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d === 'All' ? 'All departments' : d}</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 focus:outline-none cursor-pointer font-medium"
            >
              <option value="All">All statuses</option>
              <option value="Draft">Draft</option>
              <option value="Pending Sanction">Pending Sanction</option>
              <option value="Sanctioned">Sanctioned</option>
              <option value="On Hold">On Hold</option>
              <option value="Paid">Paid</option>
            </select>
          </div>
        </div>

        {/* Bulk action bar */}
        {selectedIds.size > 0 && (
          <div className="flex items-center justify-between gap-3 rounded-xl bg-blue-50 border border-blue-200 px-4 py-2.5 text-xs">
            <span className="font-bold text-blue-800">{selectedIds.size} employee{selectedIds.size === 1 ? '' : 's'} selected</span>
            <div className="flex items-center gap-2">
              <button
                onClick={openBulkSanction}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-white font-bold hover:bg-blue-700 transition cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Sanction Selected
              </button>
              <button
                onClick={clearSelection}
                className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-blue-700 font-semibold hover:bg-blue-50 transition cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-800">
            <thead className="border-b border-slate-200 bg-slate-50/60 text-slate-400 font-semibold text-[11px]">
              <tr>
                <th className="py-3 px-3 w-8">
                  <input
                    type="checkbox"
                    className="rounded border-slate-300 text-blue-600"
                    checked={
                      selectedIds.size > 0 &&
                      filteredEntries
                        .filter((e) => e.status === 'Pending Sanction')
                        .every((e) => selectedIds.has(e.id))
                    }
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedIds(
                          new Set(filteredEntries.filter((f) => f.status === 'Pending Sanction').map((f) => f.id))
                        );
                      } else {
                        clearSelection();
                      }
                    }}
                  />
                </th>
                <th className="py-3 px-3">Employee</th>
                <th className="py-3 px-3">Attendance</th>
                <th className="py-3 px-3">Gross Pay</th>
                <th className="py-3 px-3">Tax & Deductions</th>
                <th className="py-3 px-3">Net Pay</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEntries.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/60 transition">
                  <td className="py-3.5 px-3">
                    <input
                      type="checkbox"
                      className="rounded border-slate-300 text-blue-600"
                      checked={selectedIds.has(row.id)}
                      onChange={() => toggleSelect(row.id)}
                      disabled={row.status !== 'Pending Sanction'}
                    />
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2.5">
                      <img src={row.avatar} alt={row.name} className="h-7 w-7 rounded-full object-cover" />
                      <div>
                        <div className="font-bold text-slate-900">{row.name}</div>
                        <div className="text-[10px] text-slate-400 font-normal">{row.department} · {row.empId}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="font-semibold text-slate-700">{row.presentDays}/{row.workingDays} days</div>
                    <div className="text-[10px] text-slate-400">
                      {row.unpaidLeaveDays > 0 ? (
                        <span className="text-rose-500 font-semibold">{row.unpaidLeaveDays}d unpaid</span>
                      ) : (
                        <span className="text-emerald-500 font-semibold">Full attendance</span>
                      )}
                      {row.overtimeHours > 0 && <span> · {row.overtimeHours}h OT</span>}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 font-semibold text-slate-800">{fmt(row.grossPay)}</td>
                  <td className="py-3.5 px-3 font-semibold text-rose-600">-{fmt(row.totalDeductions)}</td>
                  <td className="py-3.5 px-3 font-bold text-slate-900">{fmt(row.netPay)}</td>
                  <td className="py-3.5 px-3">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${STATUS_STYLES[row.status]}`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setPayslipEntry(row)}
                        title="View Payslip"
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      {row.status === 'Pending Sanction' && (
                        <button
                          onClick={() => {
                            setSanctionTarget(row);
                            setSanctionNote('');
                          }}
                          title="Sanction Payroll"
                          className="rounded-lg border border-blue-200 bg-blue-50 p-1.5 text-blue-700 hover:bg-blue-100 transition cursor-pointer"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {row.status === 'Sanctioned' && (
                        <button
                          onClick={() => markAsPaid(row)}
                          title="Mark as Paid"
                          className="rounded-lg border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
                        >
                          <CreditCard className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {(row.status === 'Pending Sanction' || row.status === 'Sanctioned') && (
                        <button
                          onClick={() => {
                            setHoldTarget(row);
                            setHoldReason('');
                          }}
                          title="Place on Hold"
                          className="rounded-lg border border-rose-200 bg-white p-1.5 text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                        >
                          <PauseCircle className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredEntries.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400 text-xs">
                    No payroll entries match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD PAYROLL ENTRY MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 text-slate-900 shadow-2xl border border-slate-200">
            <h3 className="text-lg font-extrabold text-slate-900">Add Payroll Entry</h3>
            <p className="mt-1 text-xs text-slate-500">Taxes and deductions are calculated automatically.</p>

            <form onSubmit={handleAddEntry} className="mt-5 space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 mb-1 font-semibold">Employee Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1 font-semibold">Department</label>
                <select
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none cursor-pointer"
                >
                  {DEPARTMENTS.filter((d) => d !== 'All').map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Annual Base Salary ($)</label>
                  <input
                    type="number"
                    value={newBase}
                    onChange={(e) => setNewBase(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Monthly Bonus ($)</label>
                  <input
                    type="number"
                    value={newBonus}
                    onChange={(e) => setNewBonus(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl bg-slate-100 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2 font-bold text-white shadow-md hover:bg-blue-700 cursor-pointer"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SANCTION CONFIRMATION MODAL */}
      {sanctionTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 text-slate-900 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-2.5">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-600">
                <ShieldCheck className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Sanction Payroll</h3>
                <p className="text-[11px] text-slate-500">
                  {sanctionTarget === 'bulk'
                    ? `Approving ${selectedIds.size} employee${selectedIds.size === 1 ? '' : 's'} for disbursement`
                    : `Approving payroll for ${sanctionTarget.name}`}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5">
                {sanctionTarget === 'bulk' ? (
                  <div className="flex justify-between font-semibold text-slate-700">
                    <span>Total net payable</span>
                    <span className="font-extrabold text-slate-900">
                      {fmt(
                        entries
                          .filter((e) => selectedIds.has(e.id))
                          .reduce((acc, e) => acc + e.netPay, 0)
                      )}
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between text-slate-600">
                      <span>Gross pay</span>
                      <span className="font-bold text-slate-900">{fmt(sanctionTarget.grossPay)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Tax & deductions</span>
                      <span className="font-bold text-rose-600">-{fmt(sanctionTarget.totalDeductions)}</span>
                    </div>
                    <div className="flex justify-between font-extrabold text-slate-900 pt-1 border-t border-slate-200">
                      <span>Net payable</span>
                      <span>{fmt(sanctionTarget.netPay)}</span>
                    </div>
                  </>
                )}
              </div>

              <div>
                <label className="block text-slate-700 mb-1 font-semibold">Approving Authority</label>
                <input
                  type="text"
                  value={approverName}
                  onChange={(e) => setApproverName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1 font-semibold">Sanction Note (optional)</label>
                <textarea
                  value={sanctionNote}
                  onChange={(e) => setSanctionNote(e.target.value)}
                  rows={2}
                  placeholder="e.g. Verified against attendance & tax filings"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none resize-none"
                />
              </div>
            </div>

            <div className="pt-4 flex gap-2 justify-end text-xs">
              <button
                onClick={() => setSanctionTarget(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmSanction}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 font-bold text-white shadow-md hover:bg-blue-700 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Confirm Sanction
              </button>
            </div>
          </div>
        </div>
      )}

      {/* HOLD CONFIRMATION MODAL */}
      {holdTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-slate-900 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-2.5">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-rose-50 text-rose-600">
                <PauseCircle className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Hold Payroll</h3>
                <p className="text-[11px] text-slate-500">for {holdTarget.name}</p>
              </div>
            </div>

            <div className="mt-4 text-xs">
              <label className="block text-slate-700 mb-1 font-semibold">Reason for hold</label>
              <textarea
                value={holdReason}
                onChange={(e) => setHoldReason(e.target.value)}
                rows={3}
                placeholder="e.g. Pending bank detail verification"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-rose-500 focus:outline-none resize-none"
              />
            </div>

            <div className="pt-4 flex gap-2 justify-end text-xs">
              <button
                onClick={() => setHoldTarget(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmHold}
                className="rounded-xl bg-rose-600 px-5 py-2 font-bold text-white shadow-md hover:bg-rose-700 cursor-pointer"
              >
                Confirm Hold
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAYSLIP DETAIL MODAL */}
      {payslipEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-200 my-8">
            {/* Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={payslipEntry.avatar} alt={payslipEntry.name} className="h-10 w-10 rounded-full object-cover" />
                <div>
                  <div className="font-extrabold text-sm text-slate-900">{payslipEntry.name}</div>
                  <div className="text-[11px] text-slate-500">{payslipEntry.role} · {payslipEntry.department}</div>
                </div>
              </div>
              <button
                onClick={() => setPayslipEntry(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-5 text-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-slate-500 font-semibold">
                  <Receipt className="h-3.5 w-3.5" /> Payslip · March 2026
                </span>
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${STATUS_STYLES[payslipEntry.status]}`}>
                  {payslipEntry.status}
                </span>
              </div>

              {/* Attendance strip */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 grid grid-cols-3 gap-2 text-center">
                <div>
                  <div className="text-slate-400 text-[10px] font-semibold">Present</div>
                  <div className="font-extrabold text-slate-900">{payslipEntry.presentDays}/{payslipEntry.workingDays}</div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px] font-semibold">Unpaid Leave</div>
                  <div className="font-extrabold text-rose-600">{payslipEntry.unpaidLeaveDays}d</div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px] font-semibold">Overtime</div>
                  <div className="font-extrabold text-blue-600">{payslipEntry.overtimeHours}h</div>
                </div>
              </div>

              {/* Earnings */}
              <div>
                <h4 className="font-extrabold text-slate-800 uppercase tracking-wide text-[11px] mb-2 flex items-center gap-1.5">
                  <DollarSign className="h-3.5 w-3.5 text-emerald-600" /> Earnings
                </h4>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-slate-600">
                    <span>Monthly Base Salary</span>
                    <span className="font-semibold text-slate-900">{fmt(payslipEntry.monthlyBase)}</span>
                  </div>
                  {payslipEntry.leaveDeduction > 0 && (
                    <div className="flex justify-between text-rose-600">
                      <span>Unpaid Leave Deduction ({payslipEntry.unpaidLeaveDays}d × {fmt(payslipEntry.dailyRate)})</span>
                      <span className="font-semibold">-{fmt(payslipEntry.leaveDeduction)}</span>
                    </div>
                  )}
                  {payslipEntry.overtimePay > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>Overtime Pay ({payslipEntry.overtimeHours}h @ 1.5×)</span>
                      <span className="font-semibold text-slate-900">+{fmt(payslipEntry.overtimePay)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-600">
                    <span>Performance Bonus</span>
                    <span className="font-semibold text-slate-900">+{fmt(payslipEntry.bonus)}</span>
                  </div>
                  <div className="flex justify-between font-extrabold text-slate-900 pt-1.5 border-t border-slate-200">
                    <span>Gross Pay</span>
                    <span>{fmt(payslipEntry.grossPay)}</span>
                  </div>
                </div>
              </div>

              {/* Deductions / Taxes */}
              <div>
                <h4 className="font-extrabold text-slate-800 uppercase tracking-wide text-[11px] mb-2 flex items-center gap-1.5">
                  <Landmark className="h-3.5 w-3.5 text-rose-600" /> Taxes & Deductions
                </h4>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-slate-600">
                    <span className="inline-flex items-center gap-1"><Percent className="h-3 w-3" /> Income Tax (TDS, slab-based)</span>
                    <span className="font-semibold text-rose-600">-{fmt(payslipEntry.incomeTax)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Professional Tax (State)</span>
                    <span className="font-semibold text-rose-600">-{fmt(payslipEntry.professionalTax)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Provident Fund (Employee, 12%)</span>
                    <span className="font-semibold text-rose-600">-{fmt(payslipEntry.employeePF)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Health Insurance</span>
                    <span className="font-semibold text-rose-600">-{fmt(payslipEntry.healthInsurance)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Dental & Vision Insurance</span>
                    <span className="font-semibold text-rose-600">-{fmt(payslipEntry.dentalVisionInsurance)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Life Insurance</span>
                    <span className="font-semibold text-rose-600">-{fmt(payslipEntry.lifeInsurance)}</span>
                  </div>
                  <div className="flex justify-between font-extrabold text-rose-700 pt-1.5 border-t border-slate-200">
                    <span>Total Deductions</span>
                    <span>-{fmt(payslipEntry.totalDeductions)}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 flex items-center justify-between">
                <span className="font-extrabold text-emerald-800 text-sm">Net Take-Home Pay</span>
                <span className="font-black text-emerald-700 text-lg">{fmt(payslipEntry.netPay)}</span>
              </div>

              <div className="text-[10px] text-slate-400 flex items-center gap-1.5">
                <Building2 className="h-3 w-3" />
                Employer PF contribution of {fmt(payslipEntry.employerPF)} (matched, not deducted) also filed this cycle.
              </div>
            </div>

            <div className="p-5 border-t border-slate-100 flex gap-2 justify-end text-xs">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                Print
              </button>
              <button
                onClick={() => alert(`Downloading payslip PDF for ${payslipEntry.name}...`)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 font-bold text-white shadow-md hover:bg-blue-700 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SANCTION AUDIT TRAIL MODAL */}
      {showAuditTrail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-200 my-8">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-slate-600">
                  <History className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Sanction & Approval History</h3>
                  <p className="text-[11px] text-slate-500">Full audit trail of payroll approvals</p>
                </div>
              </div>
              <button
                onClick={() => setShowAuditTrail(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 text-xs">
              {auditLog.length === 0 ? (
                <div className="p-8 text-center text-slate-400">No sanction activity recorded yet.</div>
              ) : (
                auditLog.map((log) => (
                  <div key={log.id} className="p-4 flex items-start gap-3">
                    <div
                      className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-xl ${
                        log.action === 'Paid'
                          ? 'bg-emerald-100 text-emerald-700'
                          : log.action === 'On Hold'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {log.action === 'Paid' ? (
                        <CreditCard className="h-3.5 w-3.5" />
                      ) : log.action === 'On Hold' ? (
                        <PauseCircle className="h-3.5 w-3.5" />
                      ) : (
                        <ShieldCheck className="h-3.5 w-3.5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900">{log.action} · {log.target}</span>
                        <span className="text-[10px] text-slate-400 shrink-0">{log.timestamp}</span>
                      </div>
                      <p className="text-slate-500 mt-0.5">{log.note}</p>
                      <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                        <UserCheck className="h-3 w-3" /> {log.approver}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
