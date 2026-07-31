import React from "react";
import { ArrowLeft, Building2, DollarSign, User } from "lucide-react";
import AttendanceCalendar from "../AttendanceCalendar";

export interface EmployeeDetailedInfo {
  id?: string;
  name: string;
  role?: string;
  department: string;
  email?: string;
  phone?: string;
  avatar?: string;
  status?: string;
  employmentType?: string;
  salaryToBePaid?: number | string;
  monthlyBaseSalary?: number;
  unpaidLeaves?: number;
  bonusAmount?: number;
  baseSalary?: string | number;
  [key: string]: any;
}

interface EmployeeDetailViewProps {
  employee: EmployeeDetailedInfo;
  onBack?: () => void;
  onUpdateEmployee?: (updated: EmployeeDetailedInfo) => void;
}

export function EmployeeDetailView({ employee, onBack }: EmployeeDetailViewProps) {
  if (!employee) {
    return (
      <div className="p-6 bg-white rounded-2xl border border-slate-200 text-center">
        <p className="text-slate-500 font-bold">No employee details available.</p>
        {onBack && (
          <button onClick={onBack} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold">
            Back to Directory
          </button>
        )}
      </div>
    );
  }

  // Calculate salary to be paid if not explicitly provided
  let salaryToBePaid = employee.salaryToBePaid;
  if (salaryToBePaid === undefined) {
    if (typeof employee.monthlyBaseSalary === 'number') {
      const dailyRate = Math.round(employee.monthlyBaseSalary / 22);
      const leaveCutting = (employee.unpaidLeaves || 0) * dailyRate;
      salaryToBePaid = Math.max(0, employee.monthlyBaseSalary - leaveCutting + (employee.bonusAmount || 0));
    } else if (typeof employee.baseSalary === 'string') {
      const baseNum = parseInt(employee.baseSalary.replace(/[^0-9]/g, '')) || 0;
      salaryToBePaid = Math.round(baseNum / 12);
    } else {
      salaryToBePaid = 75000;
    }
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {onBack && (
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Directory</span>
        </button>
      )}

      {/* Main Employee Detail Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
          {employee.avatar ? (
            <img src={employee.avatar} alt={employee.name} className="h-16 w-16 rounded-2xl object-cover ring-2 ring-slate-100" />
          ) : (
            <div className="h-16 w-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xl">
              <User className="h-8 w-8" />
            </div>
          )}
          <div>
            <h3 className="text-xl font-extrabold text-slate-900">{employee.name}</h3>
            {employee.role && <p className="text-xs text-slate-500 font-medium">{employee.role}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm font-medium">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3">
            <Building2 className="h-5 w-5 text-blue-600" />
            <div>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Department</span>
              <span className="text-slate-900 font-extrabold">{employee.department}</span>
            </div>
          </div>

          <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 flex items-center gap-3">
            <DollarSign className="h-5 w-5 text-blue-600" />
            <div>
              <span className="text-xs text-blue-500 font-bold uppercase tracking-wider block">Salary to be Paid</span>
              <span className="text-blue-950 font-black text-lg">
                ₹{typeof salaryToBePaid === 'number' ? salaryToBePaid.toLocaleString() : salaryToBePaid}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Attendance Calendar View */}
      <AttendanceCalendar
        employeeId={employee.id}
        employeeName={employee.name}
        unpaidLeavesCount={employee.unpaidLeaves}
      />
    </div>
  );
}

export default EmployeeDetailView;
