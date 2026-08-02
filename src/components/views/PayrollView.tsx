import React, { useState } from 'react';
import {
  DollarSign,
  Search,
  Plus,
  X,
  ChevronRight,
  ChevronLeft,
  Printer,
  CheckCircle2,
  ArrowLeft,
  Mail,
  User,
  FileText,
  Clock,
  Briefcase,
  Layers,
  Award
} from 'lucide-react';
import { useNexusPay, NexusPayrollRecord } from '../../context/NexusPayContext';
import { PayslipModal } from '../PayslipModal';
import "../../index.css";

export const PayrollView: React.FC = () => {
  const { payrollRecords, processPayment } = useNexusPay();

  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [showPayslipModal, setShowPayslipModal] = useState<NexusPayrollRecord | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'Payroll' | 'Personal' | 'Contract' | 'Time' | 'Assets' | 'Docs'>('Payroll');

  // Custom Payment Input State inside Tab
  const [customPayInput, setCustomPayInput] = useState<string>('');

  const filteredRows = payrollRecords.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.department.toLowerCase().includes(search.toLowerCase())
  );

  const selectedIndex = payrollRecords.findIndex((r) => r.id === selectedRowId);
  const selectedRow = selectedIndex !== -1 ? payrollRecords[selectedIndex] : null;

  // Process Payroll Action (Run Entire or Custom)
  const handlePayment = (empId: string, payAmount: number) => {
    setLoading(true);
    setSuccess(false);

    setTimeout(() => {
      processPayment(empId, payAmount);
      setLoading(false);
      setSuccess(true);
    }, 1500);
  };

  // Run Entire Amount
  const handleRunEntire = (row: NexusPayrollRecord) => {
    const amountToPay = row.remainingAmount;
    if (amountToPay <= 0) return;
    handlePayment(row.empId, amountToPay);
  };

  // Custom Payment Run
  const handleRunCustom = (row: NexusPayrollRecord) => {
    const amount = parseFloat(customPayInput);
    if (!amount || amount <= 0) return;
    handlePayment(row.empId, amount);
    setCustomPayInput('');
  };

  // Navigate Prev / Next employee in full-page view
  const handlePrevEmployee = () => {
    if (selectedIndex > 0) {
      setSelectedRowId(payrollRecords[selectedIndex - 1].id);
    }
  };

  const handleNextEmployee = () => {
    if (selectedIndex < payrollRecords.length - 1) {
      setSelectedRowId(payrollRecords[selectedIndex + 1].id);
    }
  };

  // IF AN EMPLOYEE IS SELECTED: SHOW FULL-PAGE DETAILED VIEW (MATCHING IMAGE 2)
  if (selectedRow) {
    return (
      <div className="space-y-6 animate-in fade-in duration-200">
        {/* Top Back Navigation Bar */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setSelectedRowId(null)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-extrabold shadow-xs transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 text-slate-500" />
            <span>Back to Payroll List</span>
          </button>

          {/* Alert / Spinner status notifications */}
          {loading && (
            <div className="flex items-center gap-2.5 px-4 py-1.5 bg-blue-50 border border-blue-200 rounded-xl text-blue-700 font-bold text-xs">
              <div className="spinner" />
              <span>Sanctioning Payroll Funds...</span>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 px-3.5 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs font-extrabold">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Funds Disbursed Successfully!</span>
            </div>
          )}
        </div>

        {/* IMAGE 2: FULL-PAGE EMPLOYEE PROFILE HEADER */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                src={selectedRow.avatar}
                alt={selectedRow.name}
                className="h-16 w-16 rounded-2xl object-cover ring-2 ring-slate-100"
              />
              <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full bg-emerald-500 ring-2 ring-white" title="Active Staff" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-slate-900">{selectedRow.name}</h2>
                <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-600 text-[10px] font-extrabold uppercase tracking-wider">
                  Active
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">
                {selectedRow.role} <span className="text-slate-300">•</span> ({selectedRow.department})
              </p>
              <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                Employee ID: <span className="font-bold text-slate-700">#{selectedRow.empId}</span>
              </p>
            </div>
          </div>

          {/* Action buttons & Employee pagination (1 of N) */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-200 text-xs font-bold text-slate-600">
              <button
                onClick={handlePrevEmployee}
                disabled={selectedIndex === 0}
                className="p-1 rounded-lg hover:bg-white disabled:opacity-30 disabled:hover:bg-transparent transition cursor-pointer"
                title="Previous Employee"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-2 text-[11px] font-extrabold">
                {selectedIndex + 1} of {payrollRecords.length}
              </span>
              <button
                onClick={handleNextEmployee}
                disabled={selectedIndex === payrollRecords.length - 1}
                className="p-1 rounded-lg hover:bg-white disabled:opacity-30 disabled:hover:bg-transparent transition cursor-pointer"
                title="Next Employee"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <button
              onClick={() => alert(`Email notification sent to ${selectedRow.name}`)}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
            >
              <Mail className="h-3.5 w-3.5 text-slate-300" />
              <span>Send Email</span>
            </button>

            <button
              onClick={() => setShowPayslipModal(selectedRow)}
              className="px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Payslip</span>
            </button>
          </div>
        </div>

        {/* SUB-NAV TABS BAR (Personal | Contract | Payroll | Time | Assets | Docs) */}
        <div className="bg-white rounded-2xl border border-slate-200/90 px-4 py-2 shadow-xs flex items-center gap-2 overflow-x-auto text-xs font-bold text-slate-500 scrollbar-none">
          <button
            onClick={() => setActiveSubTab('Personal')}
            className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
              activeSubTab === 'Personal' ? 'bg-slate-100 text-slate-900 font-extrabold' : 'hover:text-slate-900'
            }`}
          >
            Personal Information
          </button>
          <button
            onClick={() => setActiveSubTab('Contract')}
            className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
              activeSubTab === 'Contract' ? 'bg-slate-100 text-slate-900 font-extrabold' : 'hover:text-slate-900'
            }`}
          >
            Contract
          </button>
          <button
            onClick={() => setActiveSubTab('Payroll')}
            className={`px-3.5 py-1.5 rounded-xl transition cursor-pointer ${
              activeSubTab === 'Payroll'
                ? 'bg-blue-600 text-white font-black shadow-xs'
                : 'hover:text-slate-900'
            }`}
          >
            Payroll Summary
          </button>
          <button
            onClick={() => setActiveSubTab('Time')}
            className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
              activeSubTab === 'Time' ? 'bg-slate-100 text-slate-900 font-extrabold' : 'hover:text-slate-900'
            }`}
          >
            Time Management
          </button>
          <button
            onClick={() => setActiveSubTab('Assets')}
            className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
              activeSubTab === 'Assets' ? 'bg-slate-100 text-slate-900 font-extrabold' : 'hover:text-slate-900'
            }`}
          >
            Assets (3)
          </button>
          <button
            onClick={() => setActiveSubTab('Docs')}
            className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
              activeSubTab === 'Docs' ? 'bg-slate-100 text-slate-900 font-extrabold' : 'hover:text-slate-900'
            }`}
          >
            Documents (8)
          </button>
        </div>

        {/* SUMMARY OVERVIEW STRIP (IMAGE 2 STYLE BREAKDOWN BANNER) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <span className="px-3 py-1 bg-slate-100 text-slate-700 font-extrabold text-xs rounded-xl border border-slate-200/80">
              Pay Period: Jan 26 to Feb 26, 2026
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-400">Payroll Status:</span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                  selectedRow.status === 'Paid'
                    ? 'bg-emerald-100 text-emerald-700'
                    : selectedRow.status === 'Partial'
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-rose-100 text-rose-700'
                }`}
              >
                {selectedRow.status}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
            <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl space-y-1">
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Total Net Salary</span>
              <p className="text-base font-black text-blue-950">₹{selectedRow.finalAmount.toLocaleString()}</p>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Base Monthly Salary</span>
              <p className="text-base font-extrabold text-slate-900">₹{selectedRow.normalSalary.toLocaleString()}</p>
            </div>

            <div className="p-3 bg-emerald-50/70 border border-emerald-100 rounded-xl space-y-1">
              <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Performance Bonus (+)</span>
              <p className="text-base font-extrabold text-emerald-700">+₹{selectedRow.bonus.toLocaleString()}</p>
            </div>

            <div className="p-3 bg-rose-50/70 border border-rose-100 rounded-xl space-y-1">
              <span className="text-[10px] font-bold text-rose-600 uppercase tracking-wider">Unpaid Deductions (-)</span>
              <p className="text-base font-extrabold text-rose-700">-₹{selectedRow.deductions.toLocaleString()}</p>
            </div>

            <div className="p-3 bg-emerald-50/70 border border-emerald-100 rounded-xl space-y-1">
              <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Amount Paid</span>
              <p className="text-base font-extrabold text-emerald-700">₹{selectedRow.paidAmount.toLocaleString()}</p>
            </div>

            <div className="p-3 bg-amber-50/70 border border-amber-100 rounded-xl space-y-1">
              <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Remaining Due</span>
              <p className="text-base font-black text-rose-600">₹{selectedRow.remainingAmount.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* FULL-PAGE PAY ELEMENT DETAILS & SANCTION RUN OPTIONS (User requirement: "showing down only montly salary detuctions and bonus fields") */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h3 className="text-base font-black text-slate-900">
              Monthly Salary, Deductions & Bonus Detailed Breakdown
            </h3>
            <span className="text-xs text-slate-400 font-medium">Calculated against 22 working days</span>
          </div>

          <div className="space-y-4 text-xs font-semibold">
            {/* Field 1: Monthly Base Salary */}
            <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-700 block">1. Normal Monthly Base Salary</span>
                <span className="text-[11px] text-slate-400 font-medium">Fixed monthly base disbursement</span>
              </div>
              <span className="text-lg font-black text-slate-900">₹{selectedRow.normalSalary.toLocaleString()}</span>
            </div>

            {/* Field 2: Performance Bonus (+) */}
            <div className="p-4 bg-emerald-50/80 border border-emerald-200/80 rounded-2xl flex items-center justify-between text-emerald-950">
              <div>
                <span className="text-xs font-bold text-emerald-800 block">2. Performance Bonus (+ Incentive Multiplier)</span>
                <span className="text-[11px] text-emerald-600 font-medium">Awarded based on monthly KPI achievement</span>
              </div>
              <span className="text-lg font-black text-emerald-700">+₹{selectedRow.bonus.toLocaleString()}</span>
            </div>

            {/* Field 3: Unpaid Leave Deductions (-) */}
            <div className="p-4 bg-rose-50/80 border border-rose-200/80 rounded-2xl flex items-center justify-between text-rose-950">
              <div>
                <span className="text-xs font-bold text-rose-800 block">
                  3. Unpaid Deductions (- {selectedRow.unpaidLeaveDays} Unpaid Day{selectedRow.unpaidLeaveDays === 1 ? '' : 's'})
                </span>
                <span className="text-[11px] text-rose-600 font-medium">Deducted per day rate: ₹{Math.round(selectedRow.normalSalary / 22).toLocaleString()} / day</span>
              </div>
              <span className="text-lg font-black text-rose-700">-₹{selectedRow.deductions.toLocaleString()}</span>
            </div>

            {/* Final Net Amount Box */}
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-xs font-black text-blue-900 uppercase tracking-wider block">
                  Final Net Amount to be Run
                </span>
                <span className="text-[11px] text-blue-600 font-medium">
                  Formula: Base Salary (₹{selectedRow.normalSalary.toLocaleString()}) + Bonus (+₹{selectedRow.bonus.toLocaleString()}) - Deductions (-₹{selectedRow.deductions.toLocaleString()})
                </span>
              </div>
              <span className="text-2xl font-black text-blue-700">₹{selectedRow.finalAmount.toLocaleString()}</span>
            </div>
          </div>

          {/* Sanction & Run Payment Options */}
          <div className="pt-4 border-t border-slate-100 space-y-4">
            <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
              Sanction & Bank Run Options
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Run Entire Amount */}
              <div className="p-4 bg-slate-50 border border-slate-200/90 rounded-2xl space-y-3 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Option A: Disburse Entire Remaining Balance</span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Transfer the remaining balance of ₹{selectedRow.remainingAmount.toLocaleString()} directly to {selectedRow.name}'s bank account.
                  </p>
                </div>

                <button
                  onClick={() => handleRunEntire(selectedRow)}
                  disabled={selectedRow.remainingAmount <= 0}
                  className={`w-full py-3 rounded-xl text-xs font-extrabold text-white transition cursor-pointer shadow-md flex items-center justify-center gap-2 ${
                    selectedRow.remainingAmount <= 0
                      ? 'bg-slate-300 cursor-not-allowed'
                      : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                  }`}
                >
                  <DollarSign className="h-4 w-4" />
                  <span>Run Entire Amount (₹{selectedRow.remainingAmount.toLocaleString()})</span>
                </button>
              </div>

              {/* Custom Partial Payment */}
              <div className="p-4 bg-slate-50 border border-slate-200/90 rounded-2xl space-y-3 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Option B: Custom Partial Payment</span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Specify a partial payment amount to credit immediately.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Enter custom amount (₹)"
                    value={customPayInput}
                    onChange={(e) => setCustomPayInput(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                  <button
                    onClick={() => handleRunCustom(selectedRow)}
                    disabled={selectedRow.remainingAmount <= 0}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold transition cursor-pointer shadow-xs whitespace-nowrap disabled:bg-slate-300"
                  >
                    Run Custom
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Printable Payslip Modal */}
        {showPayslipModal && (
          <PayslipModal
            record={showPayslipModal}
            onClose={() => setShowPayslipModal(null)}
          />
        )}
      </div>
    );
  }

  // IF NO EMPLOYEE IS SELECTED: DISPLAY MAIN PAYROLL DIRECTORY LIST TABLE
  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Payroll Section</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time synced salary, cuttings (unpaid leaves), and bonus breakdown for all employees.
          </p>
        </div>
      </div>

      {/* Loading Spinner Animation */}
      {loading && (
        <div className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-200 rounded-xl text-blue-700 font-bold text-sm">
          <div className="spinner" />
          <span>Processing Payroll Funds Transfer...</span>
        </div>
      )}

      {/* Green Tick Success Checkmark with Ring Pulse */}
      {success && (
        <div className="success-check my-3">
          <span>✔ Funds will be generated in bank</span>
          <div className="ring-pulse"></div>
        </div>
      )}

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm flex items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search employee in payroll..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-xs font-semibold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Full Width Payroll Employees Table */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-800">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-slate-500 font-bold text-[11px] uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Employee</th>
                <th className="py-3.5 px-4">Normal Salary</th>
                <th className="py-3.5 px-4">Final to Run</th>
                <th className="py-3.5 px-4">Paid / Remaining</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => setSelectedRowId(row.id)}
                  className="hover:bg-blue-50/50 transition cursor-pointer"
                >
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={row.avatar}
                        alt={row.name}
                        className="h-9 w-9 rounded-xl object-cover ring-2 ring-slate-100"
                      />
                      <div>
                        <div className="font-extrabold text-slate-900 text-xs">{row.name}</div>
                        <div className="text-[10px] text-slate-500 font-medium">{row.department}</div>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 font-bold text-slate-700">
                    ₹{row.normalSalary.toLocaleString()}
                  </td>

                  <td className="py-3.5 px-4 font-black text-blue-700">
                    ₹{row.finalAmount.toLocaleString()}
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="text-[11px] font-bold text-emerald-600">
                      Paid: ₹{row.paidAmount.toLocaleString()}
                    </div>
                    {row.remainingAmount > 0 ? (
                      <div className="text-[10px] font-extrabold text-rose-600">
                        Still to give: ₹{row.remainingAmount.toLocaleString()}
                      </div>
                    ) : (
                      <div className="text-[10px] font-extrabold text-emerald-600">
                        ✓ Fully Paid
                      </div>
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRowId(row.id);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 text-[11px] font-extrabold hover:bg-blue-600 hover:text-white transition cursor-pointer border border-blue-200/60"
                    >
                      <span>Open View</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Printable Payslip Modal */}
      {showPayslipModal && (
        <PayslipModal
          record={showPayslipModal}
          onClose={() => setShowPayslipModal(null)}
        />
      )}
    </div>
  );
};

export default PayrollView;
