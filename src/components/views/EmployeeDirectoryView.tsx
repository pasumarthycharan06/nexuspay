import React, { useState } from 'react';
import {
  Search,
  Plus,
  Filter,
  CheckCircle2,
  X,
  Grid,
  List,
  ChevronRight,
  Eye,
  UserCheck,
  Calculator,
  ShieldAlert,
  ArrowUpRight,
  RotateCcw,
  Building2,
  MapPin,
  Briefcase,
  Users,
  SlidersHorizontal
} from 'lucide-react';
import { EmployeeDetailView, EmployeeDetailedInfo } from './EmployeeDetailView';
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
  performanceScore: number; // 1-5
  location: string;
}

export const EmployeeDirectoryView: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>(INDIAN_EMPLOYEES_DATA);
  const [detailedOverrides, setDetailedOverrides] = useState<Record<string, EmployeeDetailedInfo>>({});
  
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [empTypeFilter, setEmpTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  // Selected Employee for Detail Page
  const [selectedEmpId, setSelectedEmpId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // New Employee Form
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [email, setEmail] = useState('');
  const [salary, setSalary] = useState('95000');
  const [empType, setEmpType] = useState<'Full-time' | 'Contract' | 'Remote'>('Full-time');

  const buildDetailedInfo = (emp: Employee): EmployeeDetailedInfo => {
    if (detailedOverrides[emp.id]) {
      return detailedOverrides[emp.id];
    }

    const numSalary = parseInt(emp.baseSalary.replace(/[^0-9]/g, '')) || 90000;
    const monthly = Math.round(numSalary / 12);

    let unpaidLeaves = (parseInt(emp.id.replace(/\D/g, '')) % 3);
    let totalLeaves = unpaidLeaves + 2;
    let bonusRateNum = parseInt(emp.bonusRate.replace(/[^0-9]/g, '')) || 10;
    let bonusAmount = Math.round((monthly * bonusRateNum) / 100);
    let bonusReason = 'Performance Merit & KPI Quarter Bonus';

    const fedTax = Math.round(monthly * 0.12);
    const stateTax = Math.round(monthly * 0.04);
    const pfTax = Math.round(monthly * 0.06);
    const healthIns = 280;
    const dentalIns = 40;
    const lifeIns = 30;

    return {
      ...emp,
      annualSalary: numSalary,
      monthlyBaseSalary: monthly,
      tenure: '2 yrs 6 mos',
      supervisor: emp.department === 'Engineering' ? 'Vikramaditya Singh (VP Eng)' : 'Kavya Reddy (HR Dir)',
      emergencyContact: {
        name: 'Family Contact (' + emp.name.split(' ')[0] + ')',
        phone: '+91 99887 11223',
        relation: 'Spouse / Parent',
      },
      bankAccount: 'HDFC / ICICI Bank •••• ' + (1000 + (parseInt(emp.id.replace(/\D/g, '')) % 8999)),
      totalLeavesTaken: totalLeaves,
      unpaidLeaves,
      bonusAmount,
      bonusReason,
      healthInsurance: healthIns,
      dentalVisionInsurance: dentalIns,
      lifeInsurance: lifeIns,
      federalTax: fedTax,
      stateTax,
      ficaTax: pfTax,
    };
  };

  // Calculate Real Net Monthly Salary after Deductions
  const calculateRealNetSalary = (emp: Employee) => {
    const detailed = buildDetailedInfo(emp);
    const monthlyBase = detailed.monthlyBaseSalary;
    
    // Deductions
    const unpaidDeduction = Math.round((monthlyBase / 22) * detailed.unpaidLeaves);
    const totalTaxes = detailed.federalTax + detailed.stateTax + detailed.ficaTax;
    const totalInsurance = detailed.healthInsurance + detailed.dentalVisionInsurance + detailed.lifeInsurance;
    const totalDeductions = unpaidDeduction + totalTaxes + totalInsurance;

    // Add Bonus
    const netSalary = monthlyBase - totalDeductions + detailed.bonusAmount;

    return {
      monthlyBase,
      totalDeductions,
      bonusAmount: detailed.bonusAmount,
      netSalary: Math.max(0, netSalary),
      unpaidLeaves: detailed.unpaidLeaves,
    };
  };

  const handleUpdateEmployeeDetails = (updated: EmployeeDetailedInfo) => {
    setDetailedOverrides((prev) => ({ ...prev, [updated.id]: updated }));
  };

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    const newEmp: Employee = {
      id: `EMP-${100 + employees.length + 1}`,
      name,
      role: role || 'Software Specialist',
      department,
      email,
      phone: '+1 (555) 123-9999',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      status: 'Active',
      employmentType: empType,
      joinDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      baseSalary: `$${parseInt(salary).toLocaleString()}`,
      bonusRate: '10%',
      performanceScore: 4.5,
      location: 'Remote, USA',
    };

    setEmployees([newEmp, ...employees]);
    setName('');
    setEmail('');
    setRole('');
    setShowAddModal(false);
  };

  const handleResetFilters = () => {
    setSearch('');
    setDeptFilter('All');
    setRoleFilter('All');
    setLocationFilter('All');
    setEmpTypeFilter('All');
    setStatusFilter('All');
  };

  const isFilterActive =
    search !== '' ||
    deptFilter !== 'All' ||
    roleFilter !== 'All' ||
    locationFilter !== 'All' ||
    empTypeFilter !== 'All' ||
    statusFilter !== 'All';

  const filteredEmployees = employees.filter((emp) => {
    const s = search.trim().toLowerCase();
    const matchesSearch =
      s === '' ||
      emp.name.toLowerCase().includes(s) ||
      emp.role.toLowerCase().includes(s) ||
      emp.email.toLowerCase().includes(s) ||
      emp.id.toLowerCase().includes(s) ||
      emp.department.toLowerCase().includes(s) ||
      emp.location.toLowerCase().includes(s) ||
      emp.phone.toLowerCase().includes(s);

    const matchesDept = deptFilter === 'All' || emp.department === deptFilter;
    const matchesRole = roleFilter === 'All' || emp.role.toLowerCase().includes(roleFilter.toLowerCase());
    const matchesLocation = locationFilter === 'All' || emp.location.toLowerCase().includes(locationFilter.toLowerCase());
    const matchesEmpType = empTypeFilter === 'All' || emp.employmentType === empTypeFilter;
    const matchesStatus = statusFilter === 'All' || emp.status === statusFilter;

    return matchesSearch && matchesDept && matchesRole && matchesLocation && matchesEmpType && matchesStatus;
  });

  const selectedEmpObj = employees.find((e) => e.id === selectedEmpId);

  // IF AN EMPLOYEE IS TAPPED/SELECTED -> SHOW FULL ADVANCED PROFILE PAGE VIEW!
  if (selectedEmpObj) {
    const detailedInfo = buildDetailedInfo(selectedEmpObj);
    return (
      <EmployeeDetailView
        employee={detailedInfo}
        onBack={() => setSelectedEmpId(null)}
        onUpdateEmployee={handleUpdateEmployeeDetails}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <UserCheck className="h-7 w-7 text-blue-600" />
            Employee Directory
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Tap on any employee to open their full HR master profile, attendance history, and monthly net salary breakdown.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-200/60 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                viewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Grid className="h-4 w-4" />
            </button>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 transition cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            <span>Add New Employee</span>
          </button>
        </div>
      </div>

      {/* ROBUST SEARCH & FILTER CONTROL PANEL */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
          {/* SEARCH BAR INPUT */}
          <div className="relative w-full lg:w-96">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, role, email, ID, location, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-9 text-xs font-semibold text-slate-900 placeholder-slate-400 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:outline-none transition shadow-2xs"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 p-0.5 rounded-full hover:bg-slate-200 transition cursor-pointer"
                title="Clear Search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* RESULTS STAT & RESET BUTTON */}
          <div className="flex items-center justify-between w-full lg:w-auto gap-3 text-xs">
            <span className="font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200/80">
              Showing <strong className="text-blue-700 font-extrabold">{filteredEmployees.length}</strong> of {employees.length} Staff Members
            </span>

            {isFilterActive && (
              <button
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100 transition cursor-pointer shadow-2xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset All Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* MULTI-CRITERIA DROPDOWN FILTERS MENU */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-3 border-t border-slate-100 text-xs font-medium">
          {/* Department Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-1">
              <Building2 className="h-3 w-3 text-blue-500" /> Department
            </label>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-800 font-bold focus:bg-white focus:border-blue-600 focus:outline-none cursor-pointer"
            >
              <option value="All">All Departments</option>
              <option value="Engineering">Engineering</option>
              <option value="Product">Product</option>
              <option value="Design">Design</option>
              <option value="Marketing">Marketing</option>
              <option value="Sales">Sales</option>
              <option value="HR">HR</option>
              <option value="Finance">Finance</option>
              <option value="Legal">Legal</option>
            </select>
          </div>

          {/* Role / Designation Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-1">
              <Briefcase className="h-3 w-3 text-emerald-500" /> Role Title
            </label>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-800 font-bold focus:bg-white focus:border-blue-600 focus:outline-none cursor-pointer"
            >
              <option value="All">All Role Levels</option>
              <option value="Engineer">Engineers & Tech</option>
              <option value="Manager">Managers & Leads</option>
              <option value="Architect">Architects & Principals</option>
              <option value="Director">Directors & VPs</option>
              <option value="Analyst">Analysts & Specialists</option>
              <option value="Specialist">Specialists</option>
            </select>
          </div>

          {/* Location Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-1">
              <MapPin className="h-3 w-3 text-rose-500" /> Work Location
            </label>
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-800 font-bold focus:bg-white focus:border-blue-600 focus:outline-none cursor-pointer"
            >
              <option value="All">All Locations</option>
              <option value="Bengaluru">Bengaluru</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Hyderabad">Hyderabad</option>
              <option value="Delhi">Delhi NCR</option>
              <option value="Pune">Pune</option>
              <option value="Chennai">Chennai</option>
              <option value="Remote">Remote / WFH</option>
            </select>
          </div>

          {/* Employment Type Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-1">
              <Users className="h-3 w-3 text-indigo-500" /> Contract Type
            </label>
            <select
              value={empTypeFilter}
              onChange={(e) => setEmpTypeFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-800 font-bold focus:bg-white focus:border-blue-600 focus:outline-none cursor-pointer"
            >
              <option value="All">All Types</option>
              <option value="Full-time">Full-time</option>
              <option value="Contract">Contract</option>
              <option value="Remote">Remote</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-1">
              <SlidersHorizontal className="h-3 w-3 text-amber-500" /> Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-800 font-bold focus:bg-white focus:border-blue-600 focus:outline-none cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
              <option value="Terminated">Terminated</option>
            </select>
          </div>
        </div>

        {/* ACTIVE FILTER BADGES ROW */}
        {isFilterActive && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-[11px]">
            <span className="text-slate-400 font-bold">Active Filters:</span>
            {search && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-800 font-bold border border-blue-200">
                Search: "{search}"
                <button onClick={() => setSearch('')} className="hover:text-blue-950 font-black cursor-pointer">✕</button>
              </span>
            )}
            {deptFilter !== 'All' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-800 font-bold border border-blue-200">
                Dept: {deptFilter}
                <button onClick={() => setDeptFilter('All')} className="hover:text-blue-950 font-black cursor-pointer">✕</button>
              </span>
            )}
            {roleFilter !== 'All' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">
                Role: {roleFilter}
                <button onClick={() => setRoleFilter('All')} className="hover:text-emerald-950 font-black cursor-pointer">✕</button>
              </span>
            )}
            {locationFilter !== 'All' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-rose-50 text-rose-800 font-bold border border-rose-200">
                Location: {locationFilter}
                <button onClick={() => setLocationFilter('All')} className="hover:text-rose-950 font-black cursor-pointer">✕</button>
              </span>
            )}
            {empTypeFilter !== 'All' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-indigo-50 text-indigo-800 font-bold border border-indigo-200">
                Type: {empTypeFilter}
                <button onClick={() => setEmpTypeFilter('All')} className="hover:text-indigo-950 font-black cursor-pointer">✕</button>
              </span>
            )}
            {statusFilter !== 'All' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-800 font-bold border border-amber-200">
                Status: {statusFilter}
                <button onClick={() => setStatusFilter('All')} className="hover:text-amber-950 font-black cursor-pointer">✕</button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Employees Table or Grid View */}
      {filteredEmployees.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-4 shadow-sm">
          <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto ring-8 ring-blue-50/50">
            <Search className="h-6 w-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-base font-extrabold text-slate-900">No matching staff members found</h3>
            <p className="text-xs text-slate-500">
              No employees matched your search term or active filter options. Try clearing your filters or refining your query.
            </p>
          </div>
          <button
            onClick={handleResetFilters}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold shadow-md shadow-blue-500/20 hover:bg-blue-700 transition cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset Search & Clear Filters</span>
          </button>
        </div>
      ) : viewMode === 'table' ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-800">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-slate-400 font-semibold text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Photo & Employee</th>
                  <th className="py-3.5 px-4">Dept & Location</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Annual Base CTC</th>
                  <th className="py-3.5 px-4">Real Net Monthly Salary</th>
                  <th className="py-3.5 px-4">Performance</th>
                  <th className="py-3.5 px-4 text-right">Master Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEmployees.map((emp) => {
                  const netInfo = calculateRealNetSalary(emp);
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
                            <div className="font-extrabold text-slate-900 text-xs group-hover:text-blue-600 transition flex items-center gap-1.5">
                              {emp.name}
                              <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                                {emp.id}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-500 font-medium">{emp.role}</div>
                            <div className="text-[10px] text-slate-400 font-mono">{emp.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-700">
                        <div>{emp.department}</div>
                        <div className="text-[10px] text-slate-400 font-medium">{emp.location}</div>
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
                        <div className="font-extrabold text-slate-900">{emp.baseSalary}</div>
                        <div className="text-[10px] text-slate-400 font-medium">~${Math.round(netInfo.monthlyBase).toLocaleString()}/mo Gross</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                            ${netInfo.netSalary.toLocaleString()} / mo
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-medium mt-0.5 flex items-center gap-1">
                          <span>Deductions: -${netInfo.totalDeductions.toLocaleString()}</span>
                          <span className="text-emerald-600 font-bold">(+${netInfo.bonusAmount} bonus)</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-block px-2 py-0.5 rounded-md bg-amber-50 text-amber-600 font-extrabold text-[11px] border border-amber-200">
                          ★ {emp.performanceScore}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedEmpId(emp.id);
                          }}
                          className="inline-flex items-center gap-1 rounded-xl bg-blue-50 border border-blue-200/80 px-3 py-1.5 text-[11px] font-bold text-blue-700 hover:bg-blue-600 hover:text-white transition cursor-pointer shadow-2xs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View Profile</span>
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
      ) : (
        /* GRID VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredEmployees.map((emp) => {
            const netInfo = calculateRealNetSalary(emp);
            return (
              <div
                key={emp.id}
                onClick={() => setSelectedEmpId(emp.id)}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-4 hover:border-blue-400 hover:shadow-md transition cursor-pointer group flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={emp.avatar}
                        alt={emp.name}
                        className="h-12 w-12 rounded-2xl object-cover ring-2 ring-slate-100 group-hover:ring-blue-400 transition"
                      />
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-900 group-hover:text-blue-600 transition flex items-center gap-1.5">
                          {emp.name}
                        </h3>
                        <p className="text-xs text-blue-600 font-semibold">{emp.role}</p>
                        <p className="text-[10px] text-slate-400 font-medium">
                          {emp.department} • <span className="font-mono">{emp.id}</span>
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        emp.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {emp.status}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs text-slate-600 pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-medium">Location:</span>
                      <span className="font-bold text-slate-800">{emp.location}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-medium">Annual Base CTC:</span>
                      <span className="font-extrabold text-slate-900">{emp.baseSalary}</span>
                    </div>

                    <div className="p-2.5 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-600">Real Net Monthly Salary:</span>
                        <span className="text-xs font-black text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-md">
                          ${netInfo.netSalary.toLocaleString()}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 flex justify-between font-medium">
                        <span>Deductions: -${netInfo.totalDeductions.toLocaleString()}</span>
                        <span className="text-emerald-600 font-bold">+${netInfo.bonusAmount} bonus</span>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedEmpId(emp.id);
                  }}
                  className="w-full rounded-xl bg-slate-50 py-2.5 text-xs font-bold text-slate-700 border border-slate-200 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>View Full Profile & Payslip</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* ADD EMPLOYEE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 text-slate-900 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-lg font-extrabold text-slate-900">Add New Employee</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddEmployee} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Morgan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Corporate Email</label>
                <input
                  type="email"
                  required
                  placeholder="alex.morgan@leadinc.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Job Role</label>
                  <input
                    type="text"
                    placeholder="e.g. Senior Designer"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none cursor-pointer"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Sales">Sales</option>
                    <option value="HR">HR</option>
                    <option value="Finance">Finance</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Annual CTC ($)</label>
                  <input
                    type="number"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Employment Type</label>
                  <select
                    value={empType}
                    onChange={(e) => setEmpType(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none cursor-pointer"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex gap-2 justify-end">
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
                  Save Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
