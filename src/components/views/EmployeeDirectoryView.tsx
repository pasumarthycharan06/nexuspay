import React, { useState } from 'react';
import { Search, CheckCircle2, Eye, ChevronRight, User, Building2, Mail, Phone, MapPin } from 'lucide-react';
import { INDIAN_EMPLOYEES_DATA } from '../../data/indianEmployees';

export interface Employee {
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
  baseSalary: string;
  bonusRate: string;
  performanceScore: number;
  location: string;
}

export interface EmployeeDirectoryViewProps {
  employees?: any[];
}

export const EmployeeDirectoryView: React.FC<EmployeeDirectoryViewProps> = ({ employees: propEmployees }) => {
  const [employees] = useState<Employee[]>(propEmployees || INDIAN_EMPLOYEES_DATA);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [selectedEmpId, setSelectedEmpId] = useState<string | null>(null);

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch =
      emp.name.toLowerCase().includes(search.toLowerCase()) ||
      emp.department.toLowerCase().includes(search.toLowerCase()) ||
      emp.role.toLowerCase().includes(search.toLowerCase());
    const matchesDept = deptFilter === 'All' || emp.department === deptFilter;
    return matchesSearch && matchesDept;
  });

  const selectedEmp = employees.find((e) => e.id === selectedEmpId);

  // If employee selected, show simple clean detail view with employee info & normal salary
  if (selectedEmp) {
    const numSalary = parseInt(selectedEmp.baseSalary.replace(/[^0-9]/g, '')) || 90000;
    const normalMonthlySalary = Math.round(numSalary / 12);

    return (
      <div className="space-y-6 max-w-3xl mx-auto">
        <button
          onClick={() => setSelectedEmpId(null)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
        >
          ← Back to Directory
        </button>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
            <img
              src={selectedEmp.avatar}
              alt={selectedEmp.name}
              className="h-16 w-16 rounded-2xl object-cover ring-2 ring-slate-100"
            />
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">{selectedEmp.name}</h2>
              <p className="text-xs text-blue-600 font-bold">{selectedEmp.role}</p>
              <p className="text-[11px] text-slate-400 font-medium">ID: {selectedEmp.id}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium">
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Department</span>
              <p className="text-sm font-extrabold text-slate-900">{selectedEmp.department}</p>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Location</span>
              <p className="text-sm font-extrabold text-slate-900">{selectedEmp.location}</p>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Email Contact</span>
              <p className="text-sm font-bold text-slate-900">{selectedEmp.email}</p>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Employment Type</span>
              <p className="text-sm font-bold text-slate-900">{selectedEmp.employmentType}</p>
            </div>
          </div>

          {/* Normal Salary to be Credited */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-blue-600 block uppercase tracking-wider">
                Normal Monthly Salary to be Credited
              </span>
              <span className="text-2xl font-black text-blue-950">
                ₹{normalMonthlySalary.toLocaleString()}
              </span>
            </div>
            <span className="px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded-xl shadow-xs">
              Active Pay Scale
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title Bar */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Employee Directory</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Employee details and normal salary to be credited.
        </p>
      </div>

      {/* Search & Dept Filter */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, role, department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-xs font-semibold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label className="text-xs font-bold text-slate-500 whitespace-nowrap">Filter Dept:</label>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 focus:bg-white focus:outline-none cursor-pointer"
          >
            <option value="All">All Departments</option>
            <option value="Engineering">Engineering</option>
            <option value="Marketing">Marketing</option>
            <option value="Sales">Sales</option>
            <option value="HR">HR</option>
            <option value="Finance">Finance</option>
          </select>
        </div>
      </div>

      {/* Directory Table showing Employee Info & Normal Salary */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-800">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-slate-500 font-bold text-[11px] uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Employee Details</th>
                <th className="py-3.5 px-4">Department</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Normal Monthly Salary</th>
                <th className="py-3.5 px-4 text-right">View Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEmployees.map((emp) => {
                const numSalary = parseInt(emp.baseSalary.replace(/[^0-9]/g, '')) || 90000;
                const normalMonthlySalary = Math.round(numSalary / 12);

                return (
                  <tr
                    key={emp.id}
                    onClick={() => setSelectedEmpId(emp.id)}
                    className="hover:bg-blue-50/50 transition cursor-pointer group"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={emp.avatar}
                          alt={emp.name}
                          className="h-10 w-10 rounded-xl object-cover ring-2 ring-slate-100 group-hover:ring-blue-400 transition"
                        />
                        <div>
                          <div className="font-extrabold text-slate-900 text-xs group-hover:text-blue-600 transition">
                            {emp.name}
                          </div>
                          <div className="text-[10px] text-slate-500 font-medium">{emp.role}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-slate-700">
                      {emp.department}
                    </td>

                    <td className="py-3.5 px-4">
                      {emp.status === 'Active' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 border border-emerald-200">
                          <CheckCircle2 className="h-3 w-3" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-600 border border-amber-200">
                          On Leave
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="text-xs font-black text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-xl inline-block">
                        ₹{normalMonthlySalary.toLocaleString()}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEmpId(emp.id);
                        }}
                        className="inline-flex items-center gap-1 rounded-xl bg-blue-50 border border-blue-200/80 px-3 py-1.5 text-[11px] font-bold text-blue-700 hover:bg-blue-600 hover:text-white transition cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View Info</span>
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
  );
};

export default EmployeeDirectoryView;
