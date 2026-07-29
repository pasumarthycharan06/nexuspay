import React, { useState, useEffect } from 'react';

export const TimeOffWidget: React.FC = () => {
  return (
    <div
      id="widget-time-off"
      className="pointer-events-auto rounded-2xl bg-card p-5 text-card-foreground shadow-xl shadow-black/10"
      style={{ animation: 'zfloat 6s ease-in-out infinite' }}
    >
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold">Time Off</span>
        <button className="text-brand font-medium hover:underline cursor-pointer">
          Request now
        </button>
      </div>

      <ul className="mt-4 space-y-3 text-xs">
        {[
          { label: 'Sick leave', val: '7 / 11 Used', w: 'w-3/5', c: 'bg-brand' },
          { label: 'Vacation leave', val: '5 / 11 Used', w: 'w-2/5', c: 'bg-emerald-500' },
          { label: 'No news leave', val: '5 / 11 Used', w: 'w-1/5', c: 'bg-destructive' },
        ].map((item) => (
          <li key={item.label}>
            <div className="flex justify-between">
              <span>{item.label}</span>
              <span className="text-muted-foreground">{item.val}</span>
            </div>
            <div className="mt-1 h-1.5 w-full rounded-full bg-muted">
              <div className={`h-full rounded-full ${item.c} ${item.w}`} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export const ClockInWidget: React.FC = () => {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => (prev + 1) % 86400);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (totalSecs: number) => {
    const hrs = String(Math.floor(totalSecs / 3600)).padStart(2, '0');
    const mins = String(Math.floor((totalSecs % 3600) / 60)).padStart(2, '0');
    const secs = String(totalSecs % 60).padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  return (
    <div
      id="widget-clock-in"
      className="pointer-events-auto rounded-2xl bg-card p-5 text-card-foreground shadow-xl shadow-black/10"
      style={{ animation: 'zfloat 6s ease-in-out infinite 0.5s' }}
    >
      <div className="flex items-center justify-between rounded-xl bg-muted px-3 py-2 text-xs">
        <span className="font-mono text-muted-foreground">{formatTime(seconds)}</span>
        <span className="rounded-full bg-brand px-2 py-1 text-[10px] font-semibold text-brand-foreground">
          Clock-In 10:25 AM
        </span>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div className="h-9 w-9 rounded-full bg-gradient-to-br from-brand to-highlight" />
        <div className="text-xs">
          <div className="font-semibold">Amanda Rocha</div>
          <div className="text-muted-foreground">Assistant Manager</div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-100 text-emerald-600 font-bold">
            ✓
          </span>
          <div>
            <div className="font-semibold">Insurance</div>
            <div className="text-muted-foreground">4 years covered</div>
          </div>
        </div>
        <span className="font-semibold">$2,680.00</span>
      </div>
    </div>
  );
};

export const PayrollWidget: React.FC = () => {
  return (
    <div
      id="widget-payroll-summary"
      className="pointer-events-auto rounded-2xl bg-card p-5 text-card-foreground shadow-xl shadow-black/10"
      style={{ animation: 'zfloat 6s ease-in-out infinite 1s' }}
    >
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold">Payroll Summary</span>
        <span className="text-brand cursor-pointer hover:underline">Download</span>
      </div>

      <div className="mt-3">
        <div className="text-2xl font-semibold text-brand">$18,000</div>
        <div className="text-xs text-muted-foreground">November 28, 2024</div>
      </div>

      <div className="mt-4 flex h-24 items-end gap-2.5">
        {[35, 60, 45, 75, 50, 95, 65].map((h, i) => (
          <div
            key={i}
            className={`flex-1 rounded-xl transition-all duration-300 ${
              i === 5 ? 'bg-brand shadow-sm' : 'bg-blue-100 dark:bg-blue-900/30'
            }`}
            style={{
              height: `${h}%`,
              animation: `zbar 1s ease-out ${i * 80}ms both`,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export const EmployeeCard: React.FC = () => {
  return (
    <div className="rounded-xl bg-card p-4 text-xs shadow-sm border border-border">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-brand to-highlight" />
          <div>
            <div className="font-semibold">Amanda Rocha</div>
            <div className="text-muted-foreground">Assistant Manager</div>
          </div>
        </div>
        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
          Active
        </span>
      </div>
      <div className="mt-4 border-t border-border pt-3 space-y-1.5">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Salary</span>
          <span className="font-semibold">$2,680.00 / mo</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Insurance</span>
          <span className="font-semibold">4 years covered</span>
        </div>
      </div>
    </div>
  );
};

export const EmployeeListWidget: React.FC = () => {
  return (
    <div className="space-y-3">
      <div className="rounded-xl bg-card p-3 text-xs shadow-sm border border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-full bg-brand/20 text-brand grid place-items-center font-bold">
              AR
            </div>
            <div>
              <div className="font-semibold">Amanda Rocha</div>
              <div className="text-[10px] text-muted-foreground">Payroll Processed</div>
            </div>
          </div>
          <span className="font-semibold">$2,680.00</span>
        </div>
      </div>

      <div className="rounded-xl bg-card p-3 text-xs shadow-sm border border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-full bg-highlight/40 text-highlight-foreground grid place-items-center font-bold">
              VS
            </div>
            <div>
              <div className="font-semibold">Victor Silva</div>
              <div className="text-[10px] text-muted-foreground">Payroll Processed</div>
            </div>
          </div>
          <span className="font-semibold">$3,120.00</span>
        </div>
      </div>

      <div className="rounded-xl bg-card p-4 text-xs shadow-sm border border-border">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-muted-foreground">Total Employees</span>
          <span className="text-brand font-bold text-sm">24 Active</span>
        </div>
        <div className="mt-2 h-1.5 w-full rounded-full bg-muted">
          <div className="h-full w-4/5 rounded-full bg-brand" />
        </div>
      </div>
    </div>
  );
};

export const PayBreakdownItem: React.FC<{
  color: string;
  label: string;
  amt: string;
  w: string;
}> = ({ color, label, amt, w }) => {
  return (
    <li className="text-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-muted text-[11px]">
            📊
          </span>
          <span className="font-medium">{label}</span>
        </div>
        <span className="font-semibold">{amt}</span>
      </div>
      <div className="ml-9 mt-1 h-1.5 w-full rounded-full bg-muted">
        <div className={`h-full rounded-full ${color} ${w}`} />
      </div>
    </li>
  );
};
