import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Clock,
  Coffee,
  AlertTriangle,
  Info,
  MapPin,
  Laptop
} from 'lucide-react';

export type AttendanceStatus = 'present' | 'absent' | 'leave' | 'halfday' | 'weekend' | 'holiday';

export interface DayAttendance {
  date: number; // Day of month 1-31
  fullDateStr: string; // e.g. "2026-03-01"
  dayOfWeek: string; // "Sun", "Mon", etc.
  status: AttendanceStatus;
  checkIn?: string;
  checkOut?: string;
  hoursWorked?: number;
  mode?: 'Office' | 'WFH' | 'On Site';
  note?: string;
}

interface AttendanceCalendarProps {
  employeeId: string;
  employeeName: string;
  unpaidLeavesCount: number;
  totalLeavesCount: number;
}

export const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({
  employeeId,
  employeeName,
  unpaidLeavesCount,
  totalLeavesCount,
}) => {
  const [selectedMonthIndex, setSelectedMonthIndex] = useState(2); // 2 = March 2026
  const [filterStatus, setFilterStatus] = useState<'all' | AttendanceStatus>('all');
  const [selectedDay, setSelectedDay] = useState<DayAttendance | null>(null);

  const months = [
    { name: 'January 2026', daysCount: 31, startOffset: 4 }, // Thu
    { name: 'February 2026', daysCount: 28, startOffset: 0 }, // Sun
    { name: 'March 2026', daysCount: 31, startOffset: 0 }, // Sun
    { name: 'April 2026', daysCount: 30, startOffset: 3 }, // Wed
  ];

  const currentMonth = months[selectedMonthIndex];

  // Deterministically generate monthly attendance record based on employee ID and day number
  const generateMonthData = (monthIdx: number): DayAttendance[] => {
    const days: DayAttendance[] = [];
    const empSeed = (parseInt(employeeId.replace(/\D/g, '')) || 1001) + monthIdx * 7;
    const daysInMonth = months[monthIdx].daysCount;
    const startOffset = months[monthIdx].startOffset;

    let leavesRemaining = totalLeavesCount;
    let absentsRemaining = unpaidLeavesCount;

    for (let d = 1; d <= daysInMonth; d++) {
      const dayOfWeekIdx = (startOffset + d - 1) % 7;
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const dayOfWeek = dayNames[dayOfWeekIdx];

      // Weekend
      if (dayOfWeekIdx === 0 || dayOfWeekIdx === 6) {
        days.push({
          date: d,
          fullDateStr: `2026-0${monthIdx + 1}-${d < 10 ? '0' + d : d}`,
          dayOfWeek,
          status: 'weekend',
          note: dayOfWeek === 'Sun' ? 'Sunday Off' : 'Saturday Weekend Off',
        });
        continue;
      }

      // Public Holiday
      if ((monthIdx === 2 && d === 17) || (monthIdx === 0 && d === 26)) {
        days.push({
          date: d,
          fullDateStr: `2026-0${monthIdx + 1}-${d < 10 ? '0' + d : d}`,
          dayOfWeek,
          status: 'holiday',
          note: monthIdx === 2 ? 'Holi National Festival' : 'Republic Day Public Holiday',
        });
        continue;
      }

      // Decide if leave or absent
      const randVal = (empSeed * 13 + d * 17) % 100;

      if (absentsRemaining > 0 && randVal < 18) {
        absentsRemaining--;
        days.push({
          date: d,
          fullDateStr: `2026-0${monthIdx + 1}-${d < 10 ? '0' + d : d}`,
          dayOfWeek,
          status: 'absent',
          note: 'Unexcused Absence / Unpaid Leave (Loss of Pay)',
        });
      } else if (leavesRemaining > 0 && randVal >= 18 && randVal < 35) {
        leavesRemaining--;
        days.push({
          date: d,
          fullDateStr: `2026-0${monthIdx + 1}-${d < 10 ? '0' + d : d}`,
          dayOfWeek,
          status: 'leave',
          note: 'Approved Casual / Sick Paid Leave',
        });
      } else if (randVal > 88 && randVal < 94) {
        days.push({
          date: d,
          fullDateStr: `2026-0${monthIdx + 1}-${d < 10 ? '0' + d : d}`,
          dayOfWeek,
          status: 'halfday',
          checkIn: '09:00 AM',
          checkOut: '01:30 PM',
          hoursWorked: 4.5,
          mode: 'Office',
          note: 'Half-Day Leave Approved (Doctor Visit)',
        });
      } else {
        const checkInMin = (empSeed + d) % 20;
        const checkInTime = `09:${checkInMin < 10 ? '0' + checkInMin : checkInMin} AM`;
        const workMode: 'Office' | 'WFH' | 'On Site' = (d % 3 === 0) ? 'WFH' : 'Office';

        days.push({
          date: d,
          fullDateStr: `2026-0${monthIdx + 1}-${d < 10 ? '0' + d : d}`,
          dayOfWeek,
          status: 'present',
          checkIn: checkInTime,
          checkOut: '06:15 PM',
          hoursWorked: 8.8,
          mode: workMode,
          note: workMode === 'WFH' ? 'Logged in via VPN (Work From Home)' : 'Biometric Swipe at Headquarters',
        });
      }
    }
    return days;
  };

  const dayRecords = generateMonthData(selectedMonthIndex);

  // Statistics
  const presentCount = dayRecords.filter((d) => d.status === 'present').length;
  const leaveCount = dayRecords.filter((d) => d.status === 'leave').length;
  const absentCount = dayRecords.filter((d) => d.status === 'absent').length;
  const halfdayCount = dayRecords.filter((d) => d.status === 'halfday').length;
  const weekendCount = dayRecords.filter((d) => d.status === 'weekend' || d.status === 'holiday').length;
  const totalWorkingDays = dayRecords.length - weekendCount;

  const attendancePercentage = Math.round(((presentCount + halfdayCount * 0.5) / totalWorkingDays) * 100);

  // Calendar Blank Leading Cells
  const leadingBlanks = Array.from({ length: months[selectedMonthIndex].startOffset });

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm space-y-5">
      {/* HEADER & MONTH SELECTOR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
              <CalendarIcon className="h-4 w-4" />
            </span>
            <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
              Attendance & Leave History Calendar
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Biometric logs and leave history for <strong className="text-slate-800">{employeeName}</strong>.
          </p>
        </div>

        {/* MONTH CONTROLS */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setSelectedMonthIndex(Math.max(0, selectedMonthIndex - 1))}
              disabled={selectedMonthIndex === 0}
              className="p-1.5 rounded-lg hover:bg-white text-slate-700 disabled:opacity-30 disabled:hover:bg-transparent transition cursor-pointer"
              title="Previous Month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-3 text-xs font-extrabold text-slate-900 min-w-[110px] text-center">
              {currentMonth.name}
            </span>
            <button
              onClick={() => setSelectedMonthIndex(Math.min(months.length - 1, selectedMonthIndex + 1))}
              disabled={selectedMonthIndex === months.length - 1}
              className="p-1.5 rounded-lg hover:bg-white text-slate-700 disabled:opacity-30 disabled:hover:bg-transparent transition cursor-pointer"
              title="Next Month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ATTENDANCE METRIC BADGES STRIP */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
        <div
          onClick={() => setFilterStatus(filterStatus === 'present' ? 'all' : 'present')}
          className={`p-2.5 rounded-xl border transition cursor-pointer flex flex-col justify-between ${
            filterStatus === 'present'
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
              : 'bg-emerald-50/70 border-emerald-200/80 text-emerald-950 hover:bg-emerald-100/70'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Present
            </span>
            <span className="text-[10px] font-extrabold bg-emerald-200/80 px-1.5 py-0.2 rounded text-emerald-900">
              {presentCount} Days
            </span>
          </div>
          <div className="text-[10px] opacity-80 mt-1">Full Day Work</div>
        </div>

        <div
          onClick={() => setFilterStatus(filterStatus === 'leave' ? 'all' : 'leave')}
          className={`p-2.5 rounded-xl border transition cursor-pointer flex flex-col justify-between ${
            filterStatus === 'leave'
              ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
              : 'bg-amber-50/70 border-amber-200/80 text-amber-950 hover:bg-amber-100/70'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="flex items-center gap-1">
              <Coffee className="h-3.5 w-3.5 text-amber-600" /> Paid Leave
            </span>
            <span className="text-[10px] font-extrabold bg-amber-200/80 px-1.5 py-0.2 rounded text-amber-900">
              {leaveCount} Days
            </span>
          </div>
          <div className="text-[10px] opacity-80 mt-1">Approved Allowance</div>
        </div>

        <div
          onClick={() => setFilterStatus(filterStatus === 'absent' ? 'all' : 'absent')}
          className={`p-2.5 rounded-xl border transition cursor-pointer flex flex-col justify-between ${
            filterStatus === 'absent'
              ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
              : 'bg-rose-50/70 border-rose-200/80 text-rose-950 hover:bg-rose-100/70'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="flex items-center gap-1">
              <XCircle className="h-3.5 w-3.5 text-rose-600" /> Unpaid Absence
            </span>
            <span className="text-[10px] font-extrabold bg-rose-200/80 px-1.5 py-0.2 rounded text-rose-900">
              {absentCount} Days
            </span>
          </div>
          <div className="text-[10px] opacity-80 mt-1">Loss of Pay</div>
        </div>

        <div
          onClick={() => setFilterStatus(filterStatus === 'halfday' ? 'all' : 'halfday')}
          className={`p-2.5 rounded-xl border transition cursor-pointer flex flex-col justify-between ${
            filterStatus === 'halfday'
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
              : 'bg-indigo-50/70 border-indigo-200/80 text-indigo-950 hover:bg-indigo-100/70'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-indigo-600" /> Half-Day
            </span>
            <span className="text-[10px] font-extrabold bg-indigo-200/80 px-1.5 py-0.2 rounded text-indigo-900">
              {halfdayCount} Days
            </span>
          </div>
          <div className="text-[10px] opacity-80 mt-1">0.5 Day Count</div>
        </div>

        <div className="p-2.5 rounded-xl border bg-blue-50/80 border-blue-200 text-blue-950 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span>Attendance Score</span>
            <span className="text-xs font-black text-blue-700">{attendancePercentage}%</span>
          </div>
          <div className="text-[10px] text-blue-700 font-semibold mt-1">
            {attendancePercentage >= 90 ? '★ Excellent Standing' : '⚠ Attendance Warning'}
          </div>
        </div>
      </div>

      {filterStatus !== 'all' && (
        <div className="flex items-center justify-between bg-slate-50 p-2 rounded-xl border border-slate-200 text-xs">
          <span className="text-slate-600 font-semibold">
            Filtered view: showing only <strong className="uppercase text-slate-900">{filterStatus}</strong> days
          </span>
          <button
            onClick={() => setFilterStatus('all')}
            className="text-blue-600 hover:underline font-bold text-xs cursor-pointer"
          >
            Reset filter (Show All)
          </button>
        </div>
      )}

      {/* CALENDAR GRID */}
      <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/40">
        {/* Days of Week Header */}
        <div className="grid grid-cols-7 bg-slate-100/90 text-center text-[11px] font-extrabold text-slate-500 border-b border-slate-200 py-2 uppercase tracking-wider">
          <div>Sun</div>
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div>Sat</div>
        </div>

        {/* Days Cells */}
        <div className="grid grid-cols-7 gap-px bg-slate-200 p-px">
          {/* Leading empty cells */}
          {leadingBlanks.map((_, idx) => (
            <div key={`blank-${idx}`} className="bg-slate-50/50 min-h-[64px] sm:min-h-[72px]" />
          ))}

          {/* Actual Month Days */}
          {dayRecords.map((day) => {
            const isSelected = selectedDay?.date === day.date;
            const matchesFilter = filterStatus === 'all' || day.status === filterStatus;

            // Style configurations based on status
            let cellStyle = 'bg-white text-slate-800';
            let badgeStyle = 'bg-slate-100 text-slate-600';
            let labelText = 'Present';

            if (day.status === 'present') {
              cellStyle = matchesFilter
                ? 'bg-emerald-50/80 hover:bg-emerald-100/80 border border-emerald-200/80 text-emerald-950'
                : 'bg-white/40 text-slate-300 opacity-40';
              badgeStyle = 'bg-emerald-600 text-white font-extrabold';
              labelText = day.mode === 'WFH' ? 'WFH' : 'Present';
            } else if (day.status === 'leave') {
              cellStyle = matchesFilter
                ? 'bg-amber-50/90 hover:bg-amber-100 border border-amber-300/80 text-amber-950'
                : 'bg-white/40 text-slate-300 opacity-40';
              badgeStyle = 'bg-amber-500 text-white font-extrabold';
              labelText = 'Paid Leave';
            } else if (day.status === 'absent') {
              cellStyle = matchesFilter
                ? 'bg-rose-50/90 hover:bg-rose-100 border border-rose-300/80 text-rose-950'
                : 'bg-white/40 text-slate-300 opacity-40';
              badgeStyle = 'bg-rose-600 text-white font-extrabold';
              labelText = 'Unpaid';
            } else if (day.status === 'halfday') {
              cellStyle = matchesFilter
                ? 'bg-indigo-50/90 hover:bg-indigo-100 border border-indigo-300/80 text-indigo-950'
                : 'bg-white/40 text-slate-300 opacity-40';
              badgeStyle = 'bg-indigo-600 text-white font-extrabold';
              labelText = 'Half Day';
            } else if (day.status === 'weekend') {
              cellStyle = 'bg-slate-100/70 text-slate-400';
              badgeStyle = 'bg-slate-200 text-slate-500 font-semibold';
              labelText = 'Off Day';
            } else if (day.status === 'holiday') {
              cellStyle = 'bg-purple-50/90 border border-purple-200 text-purple-950';
              badgeStyle = 'bg-purple-600 text-white font-extrabold';
              labelText = 'Holiday';
            }

            return (
              <div
                key={day.date}
                onClick={() => setSelectedDay(day)}
                className={`min-h-[64px] sm:min-h-[74px] p-2 flex flex-col justify-between transition cursor-pointer relative group ${cellStyle} ${
                  isSelected ? 'ring-2 ring-blue-600 z-10 shadow-md' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-xs sm:text-sm">{day.date}</span>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded ${badgeStyle}`}>
                    {labelText}
                  </span>
                </div>

                <div className="mt-1 text-[10px] space-y-0.5 font-medium">
                  {day.checkIn && (
                    <div className="flex items-center gap-1 text-[9px] font-mono text-slate-600">
                      <Clock className="h-2.5 w-2.5 text-blue-500" />
                      <span>{day.checkIn}</span>
                    </div>
                  )}
                  {day.mode && (
                    <div className="text-[9px] font-bold text-slate-500 truncate">
                      {day.mode}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* CLICKED DAY DETAILS MODAL / POPUP */}
      {selectedDay && (
        <div className="p-4 rounded-xl bg-slate-900 text-white shadow-xl border border-slate-800 space-y-3 animate-in fade-in">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-blue-400" />
              <span className="font-extrabold text-sm text-white">
                Attendance Details: {selectedDay.fullDateStr} ({selectedDay.dayOfWeek})
              </span>
            </div>
            <button
              onClick={() => setSelectedDay(null)}
              className="text-slate-400 hover:text-white font-bold text-xs"
            >
              ✕ Close
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Status</span>
              <p className="font-extrabold text-emerald-400 capitalize">{selectedDay.status}</p>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Check-In</span>
              <p className="font-bold text-slate-200">{selectedDay.checkIn || 'N/A'}</p>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Check-Out</span>
              <p className="font-bold text-slate-200">{selectedDay.checkOut || 'N/A'}</p>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Hours Logged</span>
              <p className="font-bold text-slate-200">{selectedDay.hoursWorked ? `${selectedDay.hoursWorked} hrs` : 'N/A'}</p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 text-xs text-slate-300 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-blue-400" />
              <span>{selectedDay.note}</span>
            </div>
            {selectedDay.mode && (
              <span className="px-2 py-0.5 rounded bg-blue-900 text-blue-200 text-[10px] font-bold border border-blue-700">
                Mode: {selectedDay.mode}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
