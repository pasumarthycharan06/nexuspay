import React from 'react';
import { X, Printer, Download, CheckCircle2, Building2 } from 'lucide-react';
import { NexusPayrollRecord } from '../context/NexusPayContext';

interface PayslipModalProps {
  record: NexusPayrollRecord;
  onClose: () => void;
}

export const PayslipModal: React.FC<PayslipModalProps> = ({ record, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-[200] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-150">
        {/* Header Controls */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 print:hidden">
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-xl bg-blue-600 text-white font-extrabold text-sm">
              N
            </div>
            <span className="font-extrabold text-slate-900 text-base">NexusPay Official Payslip</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold hover:bg-blue-600 hover:text-white transition cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Payslip Receipt Body */}
        <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-5 print:border-none print:bg-white print:p-0">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">SALARY PAYSLIP</h2>
              <p className="text-xs text-slate-500 font-medium">Cycle: March 2026</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-extrabold text-blue-600 block">NexusPay Software Ltd.</span>
              <span className="text-[10px] text-slate-400 font-mono">Ref: {record.id}</span>
            </div>
          </div>

          {/* Employee Details Grid */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-400 font-bold block text-[10px] uppercase">Employee Name</span>
              <span className="font-extrabold text-slate-900 text-sm">{record.name}</span>
              <span className="text-slate-500 block font-medium">ID: {record.empId}</span>
            </div>
            <div>
              <span className="text-slate-400 font-bold block text-[10px] uppercase">Department & Role</span>
              <span className="font-bold text-slate-800">{record.department}</span>
              <span className="text-slate-500 block">{record.role}</span>
            </div>
          </div>

          {/* Detailed Earnings & Deductions Breakdown */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-100 text-slate-600 font-bold text-[10px] uppercase border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                <tr>
                  <td className="py-2.5 px-3 text-slate-700">Normal Monthly Base Salary</td>
                  <td className="py-2.5 px-3 text-right font-bold text-slate-900">₹{record.normalSalary.toLocaleString()}</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 text-emerald-700 font-semibold">Performance Bonus (+)</td>
                  <td className="py-2.5 px-3 text-right font-bold text-emerald-600">+₹{record.bonus.toLocaleString()}</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 text-rose-700 font-semibold">
                    Unpaid Leave Cuttings (- {record.unpaidLeaveDays} Day{record.unpaidLeaveDays === 1 ? '' : 's'})
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-rose-600">-₹{record.deductions.toLocaleString()}</td>
                </tr>
                <tr className="bg-blue-50/70 font-extrabold text-blue-950">
                  <td className="py-3 px-3">Total Net Payable Amount</td>
                  <td className="py-3 px-3 text-right text-sm font-black text-blue-700">
                    ₹{record.finalAmount.toLocaleString()}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Payment Status Summary */}
          <div className="p-3 bg-white border border-slate-200 rounded-xl text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 font-bold">Disbursed / Paid Amount:</span>
              <span className="font-extrabold text-emerald-600">₹{record.paidAmount.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-slate-100">
              <span className="text-slate-700 font-bold">Remaining Balance to be Given:</span>
              <span className="font-extrabold text-rose-600">₹{record.remainingAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
