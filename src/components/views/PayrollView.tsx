import React, { useState } from 'react';
import { DollarSign, Search, Plus, X, ChevronRight, Printer, CheckCircle2 } from 'lucide-react';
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

  // Custom Payment Input State inside Tab
  const [customPayInput, setCustomPayInput] = useState<string>('');

  const filteredRows = payrollRecords.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.department.toLowerCase().includes(search.toLowerCase())
  );

  const selectedRow = payrollRecords.find((r) => r.id === selectedRowId);

  // Process Payroll Action (Run Entire or Custom)
  const handlePayment = (empId: string, payAmount: number) => {
    setLoading(true);
    setSuccess(false);

    setTimeout(() => {
      processPayment(empId, payAmount);
      setLoading(false);
      setSuccess(true);
    }, 2000);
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

      {/* Main Grid: Table + Employee Payroll Tab Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Payroll Employees Table */}
        <div className={`${selectedRow ? 'lg:col-span-7' : 'lg:col-span-12'} transition-all duration-200`}>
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
                  {filteredRows.map((row) => {
                    const isSelected = row.id === selectedRowId;
                    return (
                      <tr
                        key={row.id}
                        onClick={() => setSelectedRowId(row.id)}
                        className={`hover:bg-blue-50/40 transition cursor-pointer ${
                          isSelected ? 'bg-blue-50/70 font-semibold' : ''
                        }`}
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
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-[11px] font-bold hover:bg-blue-600 hover:text-white transition cursor-pointer"
                          >
                            <span>Open Tab</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Selected Employee Payroll Tab Drawer */}
        {selectedRow && (
          <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-md space-y-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <img
                  src={selectedRow.avatar}
                  alt={selectedRow.name}
                  className="h-10 w-10 rounded-xl object-cover ring-2 ring-slate-100"
                />
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900">{selectedRow.name}</h3>
                  <p className="text-[11px] text-slate-500 font-medium">{selectedRow.role} ({selectedRow.department})</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setShowPayslipModal(selectedRow)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-700 text-[11px] font-bold transition cursor-pointer"
                  title="Generate Payslip"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Payslip</span>
                </button>
                <button
                  onClick={() => setSelectedRowId(null)}
                  className="text-slate-400 hover:text-slate-700 p-1 rounded-lg transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Detailed Salary Breakdown Tab */}
            <div className="space-y-3 text-xs font-medium">
              <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl">
                <span className="text-slate-600 font-bold">1. Normal Salary (Monthly Base):</span>
                <span className="font-extrabold text-slate-900">₹{selectedRow.normalSalary.toLocaleString()}</span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-emerald-50 text-emerald-800 rounded-xl">
                <span className="font-bold">2. Performance Bonus (+):</span>
                <span className="font-extrabold text-emerald-700">+₹{selectedRow.bonus.toLocaleString()}</span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-rose-50 text-rose-800 rounded-xl">
                <span className="font-bold">
                  3. Unpaid Deductions (- {selectedRow.unpaidLeaveDays} Unpaid Day{selectedRow.unpaidLeaveDays === 1 ? '' : 's'}):
                </span>
                <span className="font-extrabold text-rose-700">-₹{selectedRow.deductions.toLocaleString()}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-blue-50 text-blue-950 rounded-xl border border-blue-200">
                <span className="font-extrabold text-xs">Final Net Amount to be Run:</span>
                <span className="font-black text-base text-blue-700">₹{selectedRow.finalAmount.toLocaleString()}</span>
              </div>

              {/* Status and Remaining Tracking */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-bold">Amount Already Paid:</span>
                  <span className="font-extrabold text-emerald-600">₹{selectedRow.paidAmount.toLocaleString()}</span>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-slate-200">
                  <span className="text-slate-700 font-extrabold">Remaining Amount Still to be Given:</span>
                  <span className="font-black text-sm text-rose-600">₹{selectedRow.remainingAmount.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Payment Action Options */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <span className="text-xs font-extrabold text-slate-800 block">Sanction & Run Options:</span>

              {/* Option 1: Run Entire Amount */}
              <button
                onClick={() => handleRunEntire(selectedRow)}
                disabled={selectedRow.remainingAmount <= 0}
                className={`w-full py-2.5 rounded-xl text-xs font-bold text-white transition cursor-pointer shadow-md flex items-center justify-center gap-2 ${
                  selectedRow.remainingAmount <= 0
                    ? 'bg-slate-300 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20'
                }`}
              >
                <DollarSign className="h-4 w-4" />
                <span>Run Entire Amount (₹{selectedRow.remainingAmount.toLocaleString()})</span>
              </button>

              {/* Option 2: Custom Payment Input */}
              {selectedRow.remainingAmount > 0 && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <span className="text-[11px] font-bold text-slate-700 block">Custom Partial Payment:</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      placeholder="Enter amount to pay now (₹)"
                      value={customPayInput}
                      onChange={(e) => setCustomPayInput(e.target.value)}
                      className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                    <button
                      onClick={() => handleRunCustom(selectedRow)}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-xs whitespace-nowrap"
                    >
                      Run Custom
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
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
