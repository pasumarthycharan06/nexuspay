import React, { useState } from 'react';
import AttendanceCalendar from '../AttendanceCalendar';
import { UserCheck, Search, Calendar, ChevronRight } from 'lucide-react';
import { INDIAN_EMPLOYEES_DATA } from '../../data/indianEmployees';

export const AttendanceLeaveView: React.FC = () => {
  const [selectedEmpId, setSelectedEmpId] = useState(INDIAN_EMPLOYEES_DATA[0].id);
  const [search, setSearch] = useState('');

  const filteredEmployees = INDIAN_EMPLOYEES_DATA.filter((emp) =>
    emp.name.toLowerCase().includes(search.toLowerCase()) ||
    emp.department.toLowerCase().includes(search.toLowerCase())
  );

  const selectedEmp = INDIAN_EMPLOYEES_DATA.find((e) => e.id === selectedEmpId) || INDIAN_EMPLOYEES_DATA[0];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Attendance & Leave
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Select an employee to view their monthly attendance calendar and leave records.
        </p>
      </div>

      {/* Employee Selection List / Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search employee for calendar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="text-xs font-bold text-slate-500">
            Active Employee: <span className="text-blue-600 font-extrabold">{selectedEmp.name}</span>
          </div>
        </div>

        {/* Employee Cards Selector */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 scrollbar-thin">
          {filteredEmployees.map((emp) => {
            const isSelected = emp.id === selectedEmpId;
            return (
              <button
                key={emp.id}
                onClick={() => setSelectedEmpId(emp.id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-blue-50 border-blue-400 text-blue-700 shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <img src={emp.avatar} alt={emp.name} className="h-6 w-6 rounded-full object-cover" />
                <span>{emp.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Render Clean White & Blue Attendance Calendar for Selected Employee */}
      <AttendanceCalendar
        employeeId={selectedEmp.id}
        employeeName={selectedEmp.name}
        unpaidLeavesCount={parseInt(selectedEmp.id.replace(/\D/g, '')) % 3}
        totalLeavesCount={3}
      />
    </div>
  );
};

export default AttendanceLeaveView;
