import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  DollarSign,
  TrendingUp,
  BarChart3,
  Settings,
  HelpCircle,
  Bell,
  Search,
  Building2,
  ChevronDown,
  Sparkles,
  CheckCircle2,
  Crown,
  LogOut,
  X,
  FileText,
  AlertTriangle,
  Clock,
  CheckCheck
} from 'lucide-react';
import { DashboardOverview } from './views/DashboardOverview';
import { EmployeeDirectoryView } from './views/EmployeeDirectoryView';
import { AttendanceLeaveView } from './views/AttendanceLeaveView';
import PayrollView from './views/PayrollView';
import { PerformanceView } from './views/PerformanceView';
import { ReportsAnalyticsView } from './views/ReportsAnalyticsView';
import { SettingsView } from './views/SettingsView';
import { HelpCenterView } from './views/HelpCenterView';
import { NexusPayProvider } from '../context/NexusPayContext';

interface WorkspaceDashboardProps {
  companyName: string;
  onLogout: () => void;
}

interface NotificationItem {
  id: string;
  category: 'Approval' | 'Deadline' | 'Alert';
  title: string;
  description: string;
  timestamp: string;
  isRead: boolean;
  urgent: boolean;
  actionLabel?: string;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'NOTIF-01',
    category: 'Approval',
    title: 'March Executive Bonus Approval',
    description: 'Q1 Sales Commission & Bonus payout of $12,400 requires final CEO sign-off before April 17.',
    timestamp: '20 mins ago',
    isRead: false,
    urgent: true,
    actionLabel: 'Approve Payroll',
  },
  {
    id: 'NOTIF-02',
    category: 'Deadline',
    title: 'Form W-2 & Tax Compliance Deadline',
    description: 'Quarterly payroll tax filing documents due in 5 days for 12 newly onboarded employees.',
    timestamp: '2 hours ago',
    isRead: false,
    urgent: true,
    actionLabel: 'Review Tax Docs',
  },
  {
    id: 'NOTIF-03',
    category: 'Approval',
    title: 'Overtime Payout Verification',
    description: 'Michael Scott submitted 8.5 hours of weekend overtime ($1,200 total) for client launch.',
    timestamp: '5 hours ago',
    isRead: false,
    urgent: false,
    actionLabel: 'Verify Hours',
  },
  {
    id: 'NOTIF-04',
    category: 'Deadline',
    title: 'Q2 Health Benefits Enrollment',
    description: 'Group health insurance document submissions closing on April 20, 2025.',
    timestamp: '1 day ago',
    isRead: true,
    urgent: false,
    actionLabel: 'View Schedule',
  },
];

export const WorkspaceDashboard: React.FC<WorkspaceDashboardProps> = ({ companyName, onLogout }) => {
  const [activeMenu, setActiveMenu] = useState('Dashboard');
  const [activeSubTab, setActiveSubTab] = useState('Overview');

  // Notifications state
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [notifFilter, setNotifFilter] = useState<'All' | 'Approvals' | 'Deadlines'>('All');

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleDismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleActionClick = (notif: NotificationItem) => {
    alert(`Action executed for "${notif.title}": ${notif.actionLabel}`);
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
    );
  };

  const filteredNotifications = notifications.filter((item) => {
    if (notifFilter === 'Approvals') return item.category === 'Approval';
    if (notifFilter === 'Deadlines') return item.category === 'Deadline';
    return true;
  });
  
  return (
    <NexusPayProvider>
      <div className="min-h-screen bg-[#f7f8fb] text-slate-900 font-sans flex flex-col md:flex-row antialiased">
      {/* LEFT SIDEBAR */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200/80 flex flex-col shrink-0">
        {/* Brand Logo & Name */}
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="grid h-8 w-8 place-items-center rounded-xl bg-blue-600 text-white font-extrabold text-sm shadow-md shadow-blue-500/20">
              N
            </div>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              NexusPay
            </span>
          </div>
        </div>

        {/* Company Dropdown Card */}
        <div className="px-5 mb-6">
          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-3 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition cursor-pointer">
            <div className="flex items-center gap-2.5 truncate">
              <div className="grid h-7 w-7 place-items-center rounded-lg bg-black text-white font-bold text-[10px]">
                <Building2 className="h-3.5 w-3.5" />
              </div>
              <span className="truncate font-bold text-slate-900 text-xs">
                {companyName || 'Lead Inc.'}
              </span>
            </div>
            <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
          </div>
        </div>

        {/* Navigation Sections */}
        <div className="px-4 flex-1 space-y-6 overflow-y-auto text-xs font-medium">
          {/* MAIN MENU */}
          <div>
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Main Menu
            </div>
            <nav className="space-y-1">
              {[
                { name: 'Dashboard', icon: LayoutDashboard },
                { name: 'Employee Directory', icon: Users },
                { name: 'Attendance & Leave', icon: CalendarCheck },
                { name: 'Payroll', icon: DollarSign },
                { name: 'Performance', icon: TrendingUp },
                { name: 'Reports & Analytics', icon: BarChart3 },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = activeMenu === item.name;
                return (
                  <button
                    key={item.name}
                    onClick={() => setActiveMenu(item.name)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition cursor-pointer ${
                      isActive
                        ? 'bg-blue-50 text-blue-600 font-bold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* OTHER */}
          <div>
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Other
            </div>
            <nav className="space-y-1">
              {[
                { name: 'Settings', icon: Settings },
                { name: 'Help Center', icon: HelpCircle },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = activeMenu === item.name;
                return (
                  <button
                    key={item.name}
                    onClick={() => setActiveMenu(item.name)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition cursor-pointer ${
                      isActive
                        ? 'bg-blue-50 text-blue-600 font-bold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Upgrade Card at Bottom */}
        <div className="p-4 m-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
          <div className="grid h-7 w-7 place-items-center rounded-lg bg-blue-100 text-blue-600 font-bold">
            <Crown className="h-4 w-4" />
          </div>
          <div>
            <div className="font-bold text-xs text-slate-900">Upgrade to Premium Plan</div>
            <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
              Unlock advanced AI analytics, priority support, and exclusive HR tools.
            </p>
          </div>
          <button
            onClick={() => alert('Upgrading workspace to Premium Enterprise tier...')}
            className="w-full rounded-xl bg-blue-600 py-2 text-xs font-bold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 transition cursor-pointer"
          >
            Upgrade Now
          </button>
        </div>
      </aside>

      {/* RIGHT MAIN CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        {/* TOP SUB-NAVBAR */}
        <header className="bg-white border-b border-slate-200/80 px-6 py-3.5 flex items-center justify-between sticky top-0 z-30">
          {/* Sub Navigation Tabs */}
          <div className="flex items-center gap-6 text-xs font-semibold text-slate-600">
            {['Overview', 'Employee List', 'Organization Chart', 'Employee Profiles'].map((tab) => {
              const isActive = activeSubTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveSubTab(tab)}
                  className={`py-1 transition cursor-pointer relative ${
                    isActive ? 'text-blue-600 font-bold' : 'hover:text-slate-900'
                  }`}
                >
                  {tab}
                  {isActive && (
                    <span className="absolute -bottom-3.5 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right User Bar */}
          <div className="flex items-center gap-4">
            {/* Bell Button & Notifications Panel */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative p-2 rounded-full transition cursor-pointer ${
                  showNotifications
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                }`}
                title="Notifications & Alerts"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-blue-600 ring-2 ring-white" />
                )}
              </button>

              {/* NOTIFICATION POPOVER PANEL */}
              {showNotifications && (
                <>
                  {/* Backdrop for closing when clicking outside */}
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowNotifications(false)}
                  />

                  <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-slate-200/90 shadow-2xl z-50 overflow-hidden text-slate-900 animate-in fade-in slide-in-from-top-2 duration-150">
                    {/* Header */}
                    <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-slate-900">Notifications</span>
                        {unreadCount > 0 ? (
                          <span className="bg-blue-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                            {unreadCount} new
                          </span>
                        ) : (
                          <span className="bg-slate-200 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            Up to date
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {unreadCount > 0 && (
                          <button
                            onClick={handleMarkAllAsRead}
                            className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 transition cursor-pointer flex items-center gap-1"
                          >
                            <CheckCheck className="h-3 w-3" />
                            Mark read
                          </button>
                        )}
                        <button
                          onClick={() => setShowNotifications(false)}
                          className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/50 transition cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Filter Tabs */}
                    <div className="px-4 py-2 bg-white border-b border-slate-100 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                      {(['All', 'Approvals', 'Deadlines'] as const).map((tab) => (
                        <button
                          key={tab}
                          onClick={() => setNotifFilter(tab)}
                          className={`px-2.5 py-1 rounded-lg transition cursor-pointer text-[11px] ${
                            notifFilter === tab
                              ? 'bg-blue-50 text-blue-600 font-bold'
                              : 'hover:bg-slate-100 text-slate-500'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>

                    {/* Notifications List */}
                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 text-xs">
                      {filteredNotifications.length === 0 ? (
                        <div className="p-8 text-center text-slate-400 space-y-2">
                          <CheckCircle2 className="h-8 w-8 mx-auto text-slate-300" />
                          <p className="font-semibold text-slate-600 text-xs">No notifications</p>
                          <p className="text-[11px] text-slate-400">You're all caught up on approvals and deadlines!</p>
                        </div>
                      ) : (
                        filteredNotifications.map((notif) => (
                          <div
                            key={notif.id}
                            className={`p-4 transition flex items-start gap-3 relative group ${
                              notif.isRead ? 'bg-white' : 'bg-blue-50/30'
                            }`}
                          >
                            {/* Icon Indicator */}
                            <div className="mt-0.5 shrink-0">
                              {notif.category === 'Approval' ? (
                                <div className="grid h-7 w-7 place-items-center rounded-xl bg-amber-100 text-amber-700">
                                  <Clock className="h-3.5 w-3.5" />
                                </div>
                              ) : (
                                <div className="grid h-7 w-7 place-items-center rounded-xl bg-purple-100 text-purple-700">
                                  <FileText className="h-3.5 w-3.5" />
                                </div>
                              )}
                            </div>

                            {/* Details */}
                            <div className="flex-1 min-w-0 pr-4">
                              <div className="flex items-center justify-between gap-2">
                                <span className={`font-bold text-xs truncate ${notif.isRead ? 'text-slate-800' : 'text-slate-900'}`}>
                                  {notif.title}
                                </span>
                                <span className="text-[10px] text-slate-400 shrink-0 font-medium">{notif.timestamp}</span>
                              </div>

                              <p className="text-[11px] text-slate-500 leading-relaxed mt-1">
                                {notif.description}
                              </p>

                              {/* Category Badge & Actions */}
                              <div className="mt-2.5 flex items-center justify-between gap-2">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                                    notif.category === 'Approval'
                                      ? 'bg-amber-50 text-amber-700 border border-amber-200/80'
                                      : 'bg-purple-50 text-purple-700 border border-purple-200/80'
                                  }`}
                                >
                                  {notif.urgent && <AlertTriangle className="h-2.5 w-2.5 text-rose-500 shrink-0" />}
                                  {notif.category}
                                </span>

                                {notif.actionLabel && (
                                  <button
                                    onClick={() => handleActionClick(notif)}
                                    className="rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs hover:bg-blue-700 transition cursor-pointer"
                                  >
                                    {notif.actionLabel}
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Dismiss button on hover */}
                            <button
                              onClick={() => handleDismissNotification(notif.id)}
                              title="Dismiss"
                              className="absolute top-3 right-3 text-slate-300 hover:text-slate-600 p-1 transition cursor-pointer opacity-0 group-hover:opacity-100"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Footer */}
                    <div className="p-2.5 border-t border-slate-100 bg-slate-50/60 text-center text-[11px] font-semibold text-slate-500">
                      Pending Approvals & Document Center
                    </div>
                  </div>
                </>
              )}
            </div>

            <button className="p-2 text-slate-500 hover:text-slate-800 rounded-full hover:bg-slate-100 transition cursor-pointer">
              <Search className="h-4 w-4" />
            </button>

            <div className="h-4 w-px bg-slate-200" />

            {/* Profile */}
            <div className="flex items-center gap-2.5">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
                alt="User Profile"
                className="h-7 w-7 rounded-full object-cover ring-2 ring-slate-100"
              />
              <span className="text-xs font-bold text-slate-800 hidden sm:inline-block">
                Rami Malek
              </span>
              <button
                onClick={onLogout}
                title="Exit to main page"
                className="p-1 text-slate-400 hover:text-red-600 transition cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </header>

        {/* MAIN BODY AREA */}
        <main className="flex-1 p-6 sm:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {activeMenu === 'Dashboard' && <DashboardOverview onNavigate={(menu) => setActiveMenu(menu)} />}
          {activeMenu === 'Employee Directory' && <EmployeeDirectoryView />}
          {activeMenu === 'Attendance & Leave' && <AttendanceLeaveView />}
          {activeMenu === 'Performance' && <PerformanceView />}
          {activeMenu === 'Reports & Analytics' && <ReportsAnalyticsView />}
          {activeMenu === 'Settings' && <SettingsView />}
          {activeMenu === 'Help Center' && <HelpCenterView />}

          {activeMenu === 'Payroll' && <PayrollView />}

        </main>
      </div>

    </div>
    </NexusPayProvider>
  );
};

export default WorkspaceDashboard;
