import React, { useState } from 'react';
import { INDIAN_EMPLOYEES_DATA } from '../../data/indianEmployees';
import {
  CalendarCheck,
  Clock,
  UserCheck,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Plus,
  Award,
  Sparkles,
  TrendingUp,
  Search,
  Filter,
  Check,
  X,
  FileText
} from 'lucide-react';

interface AttendanceRecord {
  id: string;
  name: string;
  department: string;
  avatar: string;
  date: string;
  clockIn: string;
  clockOut: string;
  workingHours: string;
  status: 'On Time' | 'Late' | 'Overtime' | 'Remote' | 'Absent';
  attendanceScore: number; // % score
  bonusEligible: boolean;
}

interface LeaveRequest {
  id: string;
  name: string;
  role: string;
  avatar: string;
  department: string;
  type: 'Paid Leave' | 'Sick Leave' | 'Casual Leave' | 'Maternity Leave';
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

const INITIAL_ATTENDANCE: AttendanceRecord[] = INDIAN_EMPLOYEES_DATA.map((emp, idx) => {
  const statuses: AttendanceRecord['status'][] = ['On Time', 'Late', 'Overtime', 'Remote', 'On Time'];
  const status = emp.status === 'On Leave' ? 'Absent' : statuses[idx % statuses.length];
  const clockInTimes = ['08:52 AM', '09:05 AM', '08:30 AM', '09:00 AM', '08:45 AM'];
  const clockOutTimes = ['05:30 PM', '06:00 PM', '07:15 PM', '05:30 PM', '05:45 PM'];

  return {
    id: `ATT-${emp.id}`,
    name: emp.name,
    department: emp.department,
    avatar: emp.avatar,
    date: 'Mar 27, 2026',
    clockIn: status === 'Absent' ? 'N/A' : clockInTimes[idx % clockInTimes.length],
    clockOut: status === 'Absent' ? 'N/A' : clockOutTimes[idx % clockOutTimes.length],
    workingHours: status === 'Absent' ? '0h' : status === 'Overtime' ? '10h 15m' : '8h 30m',
    status: status,
    attendanceScore: status === 'Absent' ? 80 : status === 'Late' ? 90 : 100,
    bonusEligible: status !== 'Absent' && status !== 'Late',
  };
});

const INITIAL_LEAVES: LeaveRequest[] = [
  {
    id: 'LR-101',
    name: INDIAN_EMPLOYEES_DATA[1].name,
    role: INDIAN_EMPLOYEES_DATA[1].role,
    avatar: INDIAN_EMPLOYEES_DATA[1].avatar,
    department: INDIAN_EMPLOYEES_DATA[1].department,
    type: 'Paid Leave',
    startDate: 'Apr 02, 2026',
    endDate: 'Apr 05, 2026',
    totalDays: 4,
    reason: 'Family vacation and personal downtime.',
    status: 'Pending',
  },
  {
    id: 'LR-102',
    name: INDIAN_EMPLOYEES_DATA[5].name,
    role: INDIAN_EMPLOYEES_DATA[5].role,
    avatar: INDIAN_EMPLOYEES_DATA[5].avatar,
    department: INDIAN_EMPLOYEES_DATA[5].department,
    type: 'Sick Leave',
    startDate: 'Mar 28, 2026',
    endDate: 'Mar 29, 2026',
    totalDays: 2,
    reason: 'Dental surgery procedure and recovery.',
    status: 'Approved',
  },
  {
    id: 'LR-103',
    name: INDIAN_EMPLOYEES_DATA[10].name,
    role: INDIAN_EMPLOYEES_DATA[10].role,
    avatar: INDIAN_EMPLOYEES_DATA[10].avatar,
    department: INDIAN_EMPLOYEES_DATA[10].department,
    type: 'Casual Leave',
    startDate: 'Apr 10, 2026',
    endDate: 'Apr 12, 2026',
    totalDays: 3,
    reason: 'Personal family event in hometown.',
    status: 'Pending',
  },
];

export const AttendanceLeaveView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'attendance' | 'leaves'>('attendance');
  const [attendanceList, setAttendanceList] = useState<AttendanceRecord[]>(INITIAL_ATTENDANCE);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(INITIAL_LEAVES);
  const [clockedIn, setClockedIn] = useState(false);
  const [clockTime, setClockTime] = useState<string | null>(null);

  // Leave Form Modal
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [leaveType, setLeaveType] = useState<'Paid Leave' | 'Sick Leave' | 'Casual Leave'>('Paid Leave');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');

  const handleClockToggle = () => {
    if (!clockedIn) {
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setClockedIn(true);
      setClockTime(now);

      const userRecord: AttendanceRecord = {
        id: `ATT-USER-${Date.now()}`,
        name: 'Rami Malek (You)',
        department: 'Executive',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        date: 'Today',
        clockIn: now,
        clockOut: 'In Progress...',
        workingHours: 'Active',
        status: 'On Time',
        attendanceScore: 100,
        bonusEligible: true,
      };
      setAttendanceList([userRecord, ...attendanceList]);
    } else {
      setClockedIn(false);
      setAttendanceList((prev) =>
        prev.map((item) =>
          item.name.includes('Rami Malek')
            ? {
                ...item,
                clockOut: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                workingHours: '8h 15m',
              }
            : item
        )
      );
    }
  };

  const handleApproveLeave = (id: string) => {
    setLeaveRequests((prev) =>
      prev.map((lr) => (lr.id === id ? { ...lr, status: 'Approved' } : lr))
    );
  };

  const handleRejectLeave = (id: string) => {
    setLeaveRequests((prev) =>
      prev.map((lr) => (lr.id === id ? { ...lr, status: 'Rejected' } : lr))
    );
  };

  const handleCreateLeaveRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate) return;

    const newReq: LeaveRequest = {
      id: `LR-${100 + leaveRequests.length + 1}`,
      name: 'Rami Malek (You)',
      role: 'Workspace Administrator',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      department: 'Management',
      type: leaveType,
      startDate,
      endDate,
      totalDays: 3,
      reason: reason || 'Personal leave request.',
      status: 'Pending',
    };

    setLeaveRequests([newReq, ...leaveRequests]);
    setShowLeaveModal(false);
    setReason('');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-slate-900 tracking-tight">
            Attendance & Leave Management
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor daily check-ins, overtime logs, perfect attendance bonus qualifications, and leave requests.
          </p>
        </div>

        {/* Live Clock-In Quick Bar */}
        <div className="flex items-center gap-3 bg-white p-2.5 rounded-2xl border border-slate-200/90 shadow-xs">
          <div className="text-right px-2">
            <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Clock Status</div>
            <div className="text-xs font-bold text-slate-900">
              {clockedIn ? `In since ${clockTime}` : 'Not Clocked In'}
            </div>
          </div>
          <button
            onClick={handleClockToggle}
            className={`px-4 py-2 rounded-xl text-xs font-bold text-white transition cursor-pointer shadow-sm ${
              clockedIn
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {clockedIn ? 'Clock Out' : 'Clock In Now'}
          </button>
        </div>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
            <UserCheck className="h-4 w-4 text-emerald-500" />
            <span>Present Today</span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">128 / 134</div>
          <div className="text-[11px] font-bold text-emerald-600">95.5% Attendance Rate</div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
            <Clock className="h-4 w-4 text-amber-500" />
            <span>Late Check-Ins</span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">3</div>
          <div className="text-[11px] text-slate-400 font-normal">Grace period &lt; 15 mins</div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
            <Award className="h-4 w-4 text-blue-600" />
            <span>Attendance Bonus Qualified</span>
          </div>
          <div className="text-2xl font-extrabold text-blue-600">112 Employees</div>
          <div className="text-[11px] font-bold text-blue-500">+5% Monthly Bonus Pool</div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
            <FileText className="h-4 w-4 text-purple-500" />
            <span>Pending Leaves</span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {leaveRequests.filter((l) => l.status === 'Pending').length}
          </div>
          <div className="text-[11px] font-bold text-purple-600">Requires Approval</div>
        </div>
      </div>

      {/* Main Tab Controls */}
      <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
        <div className="flex items-center gap-4 text-xs font-bold">
          <button
            onClick={() => setActiveTab('attendance')}
            className={`pb-2 transition cursor-pointer relative ${
              activeTab === 'attendance' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            Daily Attendance Logs
            {activeTab === 'attendance' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('leaves')}
            className={`pb-2 transition cursor-pointer relative ${
              activeTab === 'leaves' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            Leave Requests Queue ({leaveRequests.filter((l) => l.status === 'Pending').length})
            {activeTab === 'leaves' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
            )}
          </button>
        </div>

        {activeTab === 'leaves' && (
          <button
            onClick={() => setShowLeaveModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700 transition cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Request Leave</span>
          </button>
        )}
      </div>

      {/* TAB 1: ATTENDANCE LOG TABLE */}
      {activeTab === 'attendance' && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Today's Attendance Logs</h2>
            <div className="text-xs text-slate-400">Showing 5 of 134 logs</div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-800">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-slate-400 font-semibold text-[11px] uppercase">
                <tr>
                  <th className="py-3 px-3">Employee</th>
                  <th className="py-3 px-3">Check-In</th>
                  <th className="py-3 px-3">Check-Out</th>
                  <th className="py-3 px-3">Total Hours</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Bonus Eligible</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attendanceList.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={rec.avatar}
                          alt={rec.name}
                          className="h-7 w-7 rounded-full object-cover"
                        />
                        <div>
                          <div className="font-bold text-slate-900">{rec.name}</div>
                          <div className="text-[10px] text-slate-400">{rec.department}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-slate-800">{rec.clockIn}</td>
                    <td className="py-3.5 px-3 font-semibold text-slate-800">{rec.clockOut}</td>
                    <td className="py-3.5 px-3 font-bold text-slate-900">{rec.workingHours}</td>
                    <td className="py-3.5 px-3">
                      {rec.status === 'On Time' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 border border-emerald-200">
                          On Time
                        </span>
                      )}
                      {rec.status === 'Late' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-600 border border-amber-200">
                          Late (+12m)
                        </span>
                      )}
                      {rec.status === 'Overtime' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-blue-600 border border-blue-200">
                          Overtime
                        </span>
                      )}
                      {rec.status === 'Remote' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-0.5 text-[10px] font-bold text-purple-600 border border-purple-200">
                          Remote
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-3">
                      {rec.bonusEligible ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 font-extrabold text-[11px]">
                          <Sparkles className="h-3 w-3" />
                          +5% Bonus
                        </span>
                      ) : (
                        <span className="text-slate-400 font-normal">Standard</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: LEAVE REQUESTS QUEUE */}
      {activeTab === 'leaves' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {leaveRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={req.avatar}
                      alt={req.name}
                      className="h-9 w-9 rounded-full object-cover"
                    />
                    <div>
                      <h3 className="font-bold text-xs text-slate-900">{req.name}</h3>
                      <p className="text-[11px] text-slate-400">{req.role} • {req.department}</p>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      req.status === 'Approved'
                        ? 'bg-emerald-50 text-emerald-600'
                        : req.status === 'Rejected'
                        ? 'bg-rose-50 text-rose-600'
                        : 'bg-amber-50 text-amber-600'
                    }`}
                  >
                    {req.status}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl space-y-1 text-xs">
                  <div className="flex justify-between text-slate-600 font-medium">
                    <span>Leave Type:</span>
                    <span className="font-bold text-slate-900">{req.type}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 font-medium">
                    <span>Dates:</span>
                    <span className="font-bold text-slate-900">{req.startDate} - {req.endDate} ({req.totalDays} days)</span>
                  </div>
                  <p className="text-slate-500 pt-1 text-[11px] italic">"{req.reason}"</p>
                </div>

                {req.status === 'Pending' && (
                  <div className="flex gap-2 justify-end pt-1">
                    <button
                      onClick={() => handleRejectLeave(req.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </button>
                    <button
                      onClick={() => handleApproveLeave(req.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700 cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve Leave
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBMIT LEAVE MODAL */}
      {showLeaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 text-slate-900 shadow-2xl border border-slate-200">
            <h3 className="text-lg font-extrabold text-slate-900">Request Time Off</h3>
            <p className="mt-0.5 text-xs text-slate-500">Submit leave dates for supervisor approval.</p>

            <form onSubmit={handleCreateLeaveRequest} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Leave Type</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none cursor-pointer"
                >
                  <option value="Paid Leave">Paid Leave</option>
                  <option value="Sick Leave">Sick Leave</option>
                  <option value="Casual Leave">Casual Leave</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">End Date</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Reason / Notes</label>
                <textarea
                  rows={3}
                  placeholder="Provide reason for time off request..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="pt-3 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowLeaveModal(false)}
                  className="rounded-xl bg-slate-100 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2 font-bold text-white shadow-md hover:bg-blue-700 cursor-pointer"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
