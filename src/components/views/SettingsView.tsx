import React, { useState } from 'react';
import {
  Settings,
  Building2,
  Clock,
  DollarSign,
  Shield,
  Bell,
  Save,
  Check,
  CheckCircle2
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const [companyName, setCompanyName] = useState('LeadInc Global Solutions');
  const [workHours, setWorkHours] = useState('09:00 AM - 05:30 PM');
  const [bonusRateThreshold, setBonusRateThreshold] = useState('4.5');
  const [autoEmailNotify, setAutoEmailNotify] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-[28px] font-extrabold text-slate-900 tracking-tight">
          Workspace & Payroll Settings
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure corporate shift rules, automated performance bonus thresholds, tax withholding defaults, and notifications.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        {/* Company Identity */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Building2 className="h-5 w-5 text-blue-600" />
            <h2 className="text-sm font-extrabold text-slate-900">Organization Profile</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Company Registered Name</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Standard Work Hours / Shift</label>
              <input
                type="text"
                value={workHours}
                onChange={(e) => setWorkHours(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Bonus & Compensation Rules */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <DollarSign className="h-5 w-5 text-emerald-600" />
            <h2 className="text-sm font-extrabold text-slate-900">Bonus & Incentive Automation Rules</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">
                Min Performance Star Rating for Auto Bonus (1-5★)
              </label>
              <input
                type="number"
                step="0.1"
                min="1"
                max="5"
                value={bonusRateThreshold}
                onChange={(e) => setBonusRateThreshold(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl mt-5">
              <div>
                <span className="font-bold text-slate-900">Perfect Attendance +5% Multiplier</span>
                <p className="text-[10px] text-slate-400">Automatically add bonus for 100% monthly attendance</p>
              </div>
              <input type="checkbox" defaultChecked className="h-4 w-4 rounded text-blue-600 cursor-pointer" />
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Bell className="h-5 w-5 text-purple-600" />
            <h2 className="text-sm font-extrabold text-slate-900">Email & Notification Alerts</h2>
          </div>

          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
            <div>
              <span className="font-bold text-slate-900">Instant Leave & Bonus Email Alerts</span>
              <p className="text-[10px] text-slate-400">Notify HR managers when an employee requests leave or bonus approval</p>
            </div>
            <button
              type="button"
              onClick={() => setAutoEmailNotify(!autoEmailNotify)}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                autoEmailNotify ? 'bg-blue-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${
                  autoEmailNotify ? 'transform translate-x-5' : ''
                }`}
              />
            </button>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex items-center justify-end gap-3 pt-2">
          {saved && (
            <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-xs">
              <CheckCircle2 className="h-4 w-4" />
              Settings Saved Successfully!
            </span>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 transition cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>Save All Configurations</span>
          </button>
        </div>
      </form>
    </div>
  );
};
