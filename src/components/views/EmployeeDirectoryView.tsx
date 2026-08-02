import React, { useState } from 'react';
import {
  Search,
  CheckCircle2,
  Eye,
  ChevronRight,
  User,
  Building2,
  Mail,
  Phone,
  MapPin,
  UserPlus,
  Lock,
  X,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { useNexusPay } from '../../context/NexusPayContext';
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
  const { employees: contextEmployees, addEmployee } = useNexusPay();
  const employees = propEmployees || contextEmployees || INDIAN_EMPLOYEES_DATA;

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [selectedEmpId, setSelectedEmpId] = useState<string | null>(null);

  // Add New Employee Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [roleInput, setRoleInput] = useState('');
  const [deptInput, setDeptInput] = useState('Engineering');
  const [emailInput, setEmailInput] = useState('');
  const [salaryInput, setSalaryInput] = useState('10000');
  const [bonusInput, setBonusInput] = useState('10');
  const [passInput, setPassInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch =
      emp.name.toLowerCase().includes(search.toLowerCase()) ||
      emp.department.toLowerCase().includes(search.toLowerCase()) ||
      emp.role.toLowerCase().includes(search.toLowerCase());
    const matchesDept = deptFilter === 'All' || emp.department === deptFilter;
    return matchesSearch && matchesDept;
  });

  const selectedEmp = employees.find((e) => e.id === selectedEmpId);

  // Handle Add Employee Form Submit with 'loki 123' verification
  const handleAddEmployeeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!nameInput.trim()) {
      setErrorMsg('Please enter employee name.');
      return;
    }

    if (passInput.trim() !== 'loki 123') {
      setErrorMsg('Incorrect HR Password! Entry denied. Please enter loki 123 to confirm.');
      return;
    }

    // Call Context addEmployee
    addEmployee({
      name: nameInput.trim(),
      role: roleInput.trim() || 'Software Specialist',
      department: deptInput,
      email: emailInput.trim() || `${nameInput.trim().toLowerCase().replace(/\s+/g, '.')}@leadinc.com`,
      baseSalaryMonthly: parseFloat(salaryInput) || 10000,
      bonusRateNum: parseFloat(bonusInput) || 10,
    });

    setSuccessMsg(`Employee "${nameInput}" successfully verified & added!`);
    setTimeout(() => {
      setShowAddModal(false);
      setNameInput('');
      setRoleInput('');
      setPassInput('');
      setSuccessMsg('');
    }, 1200);
  };

  // If employee selected, show simple clean detail view with employee info & normal salary
  if (selectedEmp) {
    const numSalary = parseInt(selectedEmp.baseSalary.replace(/[^0-9]/g, '')) || 90000;
    const normalMonthlySalary = Math.round(numSalary / 12);

    return (
      <div className="space-y-6 max-w-3xl mx-auto">
        <button
          onClick={() => setSelectedEmpId(null)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold transition cursor-pointer"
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
      {/* Title Bar + Add Employee Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Employee Directory</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Employee directory and normal monthly base salary records.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer shadow-md shadow-blue-500/20 whitespace-nowrap"
        >
          <UserPlus className="h-4 w-4" />
          <span>+ Add New Employee / Customer</span>
        </button>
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
                          className="h-10 w-10 rounded-xl object-cover ring-2 ring-slate-100"
                        />
                        <div>
                          <div className="font-extrabold text-slate-900 text-xs">{emp.name}</div>
                          <div className="text-[11px] text-slate-500 font-medium">{emp.role}</div>
                          <div className="text-[10px] text-slate-400 font-mono">ID: {emp.id}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-slate-700">
                      {emp.department}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                        <CheckCircle2 className="h-3 w-3" />
                        {emp.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-black text-blue-700 text-sm">
                      ₹{normalMonthlySalary.toLocaleString()}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEmpId(emp.id);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-[11px] font-bold group-hover:bg-blue-600 group-hover:text-white transition cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View Details</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD NEW EMPLOYEE MODAL WITH PASSWORD (loki 123) VERIFICATION */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 border border-slate-200 relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                  <UserPlus className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Add New Employee / Customer</h3>
                  <p className="text-xs text-slate-500 font-medium">Authorized HR Entry Form</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-bold flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs font-bold flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleAddEmployeeSubmit} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-700 font-bold block">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Kumar"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-700 font-bold block">Role / Designation</label>
                  <input
                    type="text"
                    placeholder="e.g. Senior Tech Lead"
                    value={roleInput}
                    onChange={(e) => setRoleInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-700 font-bold block">Department</label>
                  <select
                    value={deptInput}
                    onChange={(e) => setDeptInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none cursor-pointer"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Sales">Sales</option>
                    <option value="HR">HR</option>
                    <option value="Finance">Finance</option>
                    <option value="Operations">Operations</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-700 font-bold block">Email Contact</label>
                  <input
                    type="email"
                    placeholder="e.g. ramesh@leadinc.com"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-700 font-bold block">Normal Monthly Base Salary (₹)</label>
                  <input
                    type="number"
                    required
                    placeholder="10000"
                    value={salaryInput}
                    onChange={(e) => setSalaryInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-700 font-bold block">Bonus Rate (%)</label>
                  <input
                    type="number"
                    placeholder="10"
                    value={bonusInput}
                    onChange={(e) => setBonusInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Password Authorization Field */}
              <div className="p-3.5 bg-blue-50/80 border border-blue-200 rounded-2xl space-y-1.5">
                <div className="flex items-center gap-1.5 text-blue-900 font-extrabold text-xs">
                  <Lock className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>HR Confirmation Security Verification *</span>
                </div>
                <p className="text-[11px] text-blue-700 font-medium">
                  Enter HR password <code className="bg-blue-100 px-1.5 py-0.5 rounded font-mono font-bold text-blue-900">loki 123</code> to confirm entry.
                </p>
                <input
                  type="password"
                  required
                  placeholder="Enter HR password (loki 123)"
                  value={passInput}
                  onChange={(e) => setPassInput(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-blue-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold transition cursor-pointer shadow-md shadow-blue-500/20"
                >
                  Confirm & Add Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeDirectoryView;
