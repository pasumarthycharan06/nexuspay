import React, { useState, useEffect } from 'react';
import AttendanceCalendar from '../AttendanceCalendar';
import { UserCheck, Search, Loader2 } from 'lucide-react';
import { useNexusPay } from '../../context/NexusPayContext';

export const AttendanceLeaveView: React.FC = () => {
  const { employees, loading } = useNexusPay();
  const [selectedEmpId, setSelectedEmpId] = useState<string>('');
  const [search, setSearch] = useState('');

  // Once employees load from MySQL, auto-select the first one
  useEffect(() => {
    if (employees.length > 0 && !selectedEmpId) {
      setSelectedEmpId(employees[0].id);
    }
  }, [employees, selectedEmpId]);

  const filteredEmployees = employees.filter((emp) =>
    emp.name.toLowerCase().includes(search.toLowerCase()) ||
    emp.department.toLowerCase().includes(search.toLowerCase())
  );

  const selectedEmp = employees.find((e) => e.id === selectedEmpId) || employees[0];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 gap-3 text-slate-500">
        <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
        <span className="text-sm font-semibold">Loading employees from MySQL...</span>
      </div>
    );
  }

  if (employees.length === 0) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-400 text-sm">
        No employees found. Make sure the backend server is running on port 3001.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Attendance &amp; Leave
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Select an employee to view their monthly attendance calendar. Changes save to MySQL automatically.
        </p>
      </div>

      {/* Employee Selection */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search employee..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
            <UserCheck className="h-3.5 w-3.5 text-blue-500" />
            Active: <span className="text-blue-600 font-extrabold">{selectedEmp?.name || '—'}</span>
            <span className="text-slate-300 ml-1">({employees.length} in MySQL)</span>
          </div>
        </div>

        {/* Employee Cards */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1">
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

      {/* Attendance Calendar — saves to MySQL via context */}
      {selectedEmp && (
        <AttendanceCalendar
          employeeId={selectedEmp.id}
          employeeName={selectedEmp.name}
          unpaidLeavesCount={0}
          totalLeavesCount={3}
        />
      )}
    </div>
  );
};

export default AttendanceLeaveView;
