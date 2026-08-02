import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  Users,
  X,
  Filter,
  DollarSign,
  Gift,
  PartyPopper,
  AlertTriangle,
  Briefcase
} from 'lucide-react';

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD format (e.g. '2026-08-15')
  dayNumber: number; // Day of current month e.g. 15
  time: string; // e.g. '10:00 AM - 11:00 AM'
  category: 'Meeting' | 'Payroll' | 'Holiday' | 'Birthday' | 'Deadline';
  color: string; // Tailwind color classes
  location?: string;
  description?: string;
  attendees?: string[];
}

const INITIAL_EVENTS: CalendarEvent[] = [
  {
    id: 'EV-01',
    title: 'Monthly Base Payroll Disbursement',
    date: '2026-08-01',
    dayNumber: 1,
    time: '09:00 AM - 10:00 AM',
    category: 'Payroll',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    description: 'Bank transfer disbursement for 52 staff members.',
    attendees: ['Finance Team', 'HR Ops']
  },
  {
    id: 'EV-02',
    title: 'Executive Product & HR Review',
    date: '2026-08-04',
    dayNumber: 4,
    time: '11:00 AM - 12:30 PM',
    category: 'Meeting',
    color: 'bg-blue-50 text-blue-700 border-blue-200',
    location: 'Conference Room Alpha / Google Meet',
    description: 'Q3 hiring goals, compensation adjustments, and engineering roadmap.',
    attendees: ['Aarav Sharma', 'Ananya Patel', 'Vikramaditya Singh']
  },
  {
    id: 'EV-03',
    title: 'Aarav Sharma Birthday 🎂',
    date: '2026-08-08',
    dayNumber: 8,
    time: 'All Day',
    category: 'Birthday',
    color: 'bg-amber-50 text-amber-800 border-amber-200',
    description: 'Team celebration and cake cutting in main lounge.',
    attendees: ['All Engineering Staff']
  },
  {
    id: 'EV-04',
    title: 'Form W-2 Tax Filing Deadline',
    date: '2026-08-12',
    dayNumber: 12,
    time: '05:00 PM',
    category: 'Deadline',
    color: 'bg-rose-50 text-rose-700 border-rose-200',
    description: 'Final submission deadline for quarterly tax forms.',
    attendees: ['Payroll Team']
  },
  {
    id: 'EV-05',
    title: 'Independence Day Holiday 🇮🇳',
    date: '2026-08-15',
    dayNumber: 15,
    time: 'All Day',
    category: 'Holiday',
    color: 'bg-purple-50 text-purple-700 border-purple-200',
    description: 'National public holiday. Office remains closed.',
    attendees: ['All Employees']
  },
  {
    id: 'EV-06',
    title: 'March Performance Bonus Sanction',
    date: '2026-08-18',
    dayNumber: 18,
    time: '02:00 PM - 03:00 PM',
    category: 'Payroll',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    description: 'Review performance bonuses and sanction credits.',
    attendees: ['HR Director', 'Accounts']
  },
  {
    id: 'EV-07',
    title: 'Design & UX Sprint Planning',
    date: '2026-08-22',
    dayNumber: 22,
    time: '10:30 AM - 11:30 AM',
    category: 'Meeting',
    color: 'bg-blue-50 text-blue-700 border-blue-200',
    location: 'Design Studio 2',
    description: 'Review user interface mockups and design system components.',
    attendees: ['Priya Sundaram', 'Design Team']
  },
  {
    id: 'EV-08',
    title: 'Quarterly HR Townhall Meeting',
    date: '2026-08-28',
    dayNumber: 28,
    time: '04:00 PM - 05:30 PM',
    category: 'Meeting',
    color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    location: 'Main Auditorium & Live Stream',
    description: 'Company updates, Q&A session with leadership, employee awards.',
    attendees: ['All Employees']
  }
];

export const GoogleCalendarView: React.FC = () => {
  const [events, setEvents] = useState<CalendarEvent[]>(INITIAL_EVENTS);
  const [activeView, setActiveView] = useState<'Month' | 'Week' | 'Agenda'>('Month');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Filter Categories State
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    'Meeting',
    'Payroll',
    'Holiday',
    'Birthday',
    'Deadline'
  ]);

  // Selected Event Popover / Modal State
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  // New Event Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('2026-08-15');
  const [newTime, setNewTime] = useState('10:00 AM - 11:00 AM');
  const [newCategory, setNewCategory] = useState<'Meeting' | 'Payroll' | 'Holiday' | 'Birthday' | 'Deadline'>('Meeting');
  const [newDesc, setNewDesc] = useState('');
  const [newLocation, setNewLocation] = useState('');

  // Days in August 2026 (31 days, starts on Saturday day index 6)
  const totalDaysInMonth = 31;
  const startDayOfWeek = 6; // Saturday (0=Sun, 1=Mon, ..., 6=Sat)

  const toggleCategory = (cat: string) => {
    if (selectedCategories.includes(cat)) {
      setSelectedCategories(selectedCategories.filter((c) => c !== cat));
    } else {
      setSelectedCategories([...selectedCategories, cat]);
    }
  };

  const filteredEvents = events.filter((ev) => {
    const matchesCategory = selectedCategories.includes(ev.category);
    const matchesSearch =
      ev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleCreateEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const dayNum = parseInt(newDate.split('-')[2]) || 15;
    let colorClass = 'bg-blue-50 text-blue-700 border-blue-200';
    if (newCategory === 'Payroll') colorClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (newCategory === 'Holiday') colorClass = 'bg-purple-50 text-purple-700 border-purple-200';
    if (newCategory === 'Birthday') colorClass = 'bg-amber-50 text-amber-800 border-amber-200';
    if (newCategory === 'Deadline') colorClass = 'bg-rose-50 text-rose-700 border-rose-200';

    const createdEvent: CalendarEvent = {
      id: `EV-${Date.now()}`,
      title: newTitle.trim(),
      date: newDate,
      dayNumber: dayNum,
      time: newTime.trim() || 'All Day',
      category: newCategory,
      color: colorClass,
      description: newDesc.trim() || 'Workspace event.',
      location: newLocation.trim() || undefined
    };

    setEvents([createdEvent, ...events]);
    setShowAddModal(false);
    setNewTitle('');
    setNewDesc('');
    setNewLocation('');
  };

  const handleDeleteEvent = (id: string) => {
    setEvents(events.filter((e) => e.id !== id));
    setSelectedEvent(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* GOOGLE CALENDAR HEADER TOP BAR */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left Side: Brand Logo, Month & Today navigation */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <CalendarIcon className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                Workspace Calendar
              </h1>
              <p className="text-xs text-slate-500 font-medium">Google Calendar Events & Schedule</p>
            </div>
          </div>

          <div className="h-6 w-px bg-slate-200 hidden sm:block" />

          {/* Today & Month Navigation Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => alert('Jumping to Today (August 2026)...')}
              className="px-3 py-1.5 rounded-xl border border-slate-200/90 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer"
            >
              Today
            </button>
            <div className="flex items-center gap-1">
              <button className="p-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition cursor-pointer">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button className="p-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition cursor-pointer">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <span className="text-sm font-black text-slate-900 ml-1">August 2026</span>
          </div>
        </div>

        {/* Right Side: View Switcher (Month | Week | Agenda), Search & + Create Event Button */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Events */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search calendar events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none w-44 sm:w-56"
            />
          </div>

          {/* View Toggles */}
          <div className="flex items-center p-1 bg-slate-100 rounded-xl text-xs font-bold text-slate-600 border border-slate-200/80">
            {(['Month', 'Week', 'Agenda'] as const).map((view) => (
              <button
                key={view}
                onClick={() => setActiveView(view)}
                className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                  activeView === view ? 'bg-white text-slate-900 shadow-2xs font-extrabold' : 'hover:text-slate-900'
                }`}
              >
                {view}
              </button>
            ))}
          </div>

          {/* + Create Event Button (Google style icon) */}
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold flex items-center gap-2 transition cursor-pointer shadow-md shadow-blue-500/20"
          >
            <Plus className="h-4 w-4" />
            <span>Create Event</span>
          </button>
        </div>
      </div>

      {/* MAIN BODY GRID: SIDEBAR FILTERS + GOOGLE CALENDAR GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT SIDEBAR: EVENT CATEGORY FILTERS & MINI SUMMARY */}
        <div className="lg:col-span-3 space-y-4">
          {/* Category Filters Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Filter className="h-3.5 w-3.5 text-blue-600" />
                Event Filters
              </span>
              <span className="text-[10px] font-bold text-slate-400">Google Calendar Sync</span>
            </div>

            <div className="space-y-2 text-xs font-semibold">
              {[
                { name: 'Meeting', label: 'Team Meetings & Syncs', color: 'bg-blue-500' },
                { name: 'Payroll', label: 'Payroll & Salaries', color: 'bg-emerald-500' },
                { name: 'Holiday', label: 'Company Holidays', color: 'bg-purple-500' },
                { name: 'Birthday', label: 'Birthdays & Events', color: 'bg-amber-500' },
                { name: 'Deadline', label: 'Deadlines & Taxes', color: 'bg-rose-500' },
              ].map((cat) => {
                const isChecked = selectedCategories.includes(cat.name);
                return (
                  <label
                    key={cat.name}
                    className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`h-3 w-3 rounded-full ${cat.color}`} />
                      <span className="text-slate-800 font-bold">{cat.label}</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleCategory(cat.name)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer h-4 w-4"
                    />
                  </label>
                );
              })}
            </div>
          </div>

          {/* Mini Upcoming Events Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
            <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
              Upcoming August Events ({filteredEvents.length})
            </h3>

            <div className="space-y-2.5 text-xs font-medium max-h-72 overflow-y-auto scrollbar-thin">
              {filteredEvents.slice(0, 5).map((ev) => (
                <div
                  key={ev.id}
                  onClick={() => setSelectedEvent(ev)}
                  className={`p-3 rounded-xl border transition cursor-pointer hover:shadow-xs ${ev.color}`}
                >
                  <div className="font-extrabold leading-tight">{ev.title}</div>
                  <div className="flex items-center justify-between text-[11px] font-semibold mt-1 opacity-80">
                    <span>Aug {ev.dayNumber}, 2026</span>
                    <span>{ev.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT MAIN CALENDAR GRID VIEW */}
        <div className="lg:col-span-9">
          {activeView === 'Agenda' ? (
            /* AGENDA LIST VIEW */
            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
              <h2 className="text-base font-extrabold text-slate-900">Agenda Event Stream (August 2026)</h2>
              <div className="divide-y divide-slate-100">
                {filteredEvents.map((ev) => (
                  <div
                    key={ev.id}
                    onClick={() => setSelectedEvent(ev)}
                    className="py-3.5 flex items-center justify-between hover:bg-slate-50 px-3 rounded-xl transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-center font-bold px-3 py-1.5 bg-slate-100 rounded-xl min-w-16">
                        <span className="text-[10px] text-slate-400 uppercase block">AUG</span>
                        <span className="text-lg font-black text-slate-900 leading-none">{ev.dayNumber}</span>
                      </div>
                      <div>
                        <h4 className="font-extrabold text-slate-900 text-xs">{ev.title}</h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">{ev.description}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-extrabold border ${ev.color}`}>
                        {ev.category}
                      </span>
                      <p className="text-[11px] font-bold text-slate-400 mt-1">{ev.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* MONTHLY / WEEKLY GRID VIEW */
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
              {/* Day Header Row */}
              <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/90 text-center text-xs font-extrabold text-slate-600 py-3">
                <span>SUN</span>
                <span>MON</span>
                <span>TUE</span>
                <span>WED</span>
                <span>THU</span>
                <span>FRI</span>
                <span>SAT</span>
              </div>

              {/* Days Cell Grid (35 cells for 5 full weeks) */}
              <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 bg-white">
                {Array.from({ length: 35 }).map((_, idx) => {
                  const dayNum = idx - startDayOfWeek + 1;
                  const isValidDay = dayNum >= 1 && dayNum <= totalDaysInMonth;
                  const dayEvents = isValidDay
                    ? filteredEvents.filter((ev) => ev.dayNumber === dayNum)
                    : [];
                  const isToday = dayNum === 1; // August 1st indicator

                  return (
                    <div
                      key={idx}
                      onClick={() => {
                        if (isValidDay) {
                          setNewDate(`2026-08-${String(dayNum).padStart(2, '0')}`);
                          setShowAddModal(true);
                        }
                      }}
                      className={`min-h-28 p-1.5 transition-all relative flex flex-col justify-start group cursor-pointer ${
                        isValidDay ? 'hover:bg-slate-50/80' : 'bg-slate-50/40 text-slate-300'
                      }`}
                    >
                      {/* Day Number Label */}
                      {isValidDay && (
                        <div className="flex items-center justify-between px-1 mb-1">
                          <span
                            className={`text-xs font-black h-6 w-6 grid place-items-center rounded-full ${
                              isToday
                                ? 'bg-blue-600 text-white shadow-xs'
                                : 'text-slate-700 group-hover:text-blue-600'
                            }`}
                          >
                            {dayNum}
                          </span>
                          {isToday && <span className="text-[9px] font-extrabold text-blue-600 uppercase">Today</span>}
                        </div>
                      )}

                      {/* Event Badges rendered in Cell */}
                      {isValidDay && (
                        <div className="space-y-1 overflow-y-auto max-h-20 scrollbar-none">
                          {dayEvents.map((ev) => (
                            <div
                              key={ev.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedEvent(ev);
                              }}
                              className={`px-2 py-1 rounded-lg text-[10px] font-bold border truncate hover:opacity-90 transition cursor-pointer shadow-2xs ${ev.color}`}
                              title={`${ev.title} (${ev.time})`}
                            >
                              <div className="truncate font-extrabold">{ev.title}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* EVENT DETAILS MODAL / POPOVER */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200 relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className={`px-2.5 py-0.5 rounded-md text-xs font-extrabold border ${selectedEvent.color}`}>
                {selectedEvent.category}
              </span>
              <button
                onClick={() => setSelectedEvent(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-xl hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <h3 className="text-lg font-black text-slate-900 leading-tight">{selectedEvent.title}</h3>

            <div className="space-y-2 text-xs font-medium text-slate-700">
              <div className="flex items-center gap-2 text-slate-600">
                <Clock className="h-4 w-4 text-blue-600 shrink-0" />
                <span className="font-bold">Aug {selectedEvent.dayNumber}, 2026 • {selectedEvent.time}</span>
              </div>

              {selectedEvent.location && (
                <div className="flex items-center gap-2 text-slate-600">
                  <MapPin className="h-4 w-4 text-rose-500 shrink-0" />
                  <span>{selectedEvent.location}</span>
                </div>
              )}

              {selectedEvent.description && (
                <p className="p-3 bg-slate-50 rounded-xl text-slate-600 border border-slate-100">
                  {selectedEvent.description}
                </p>
              )}

              {selectedEvent.attendees && selectedEvent.attendees.length > 0 && (
                <div className="pt-1">
                  <span className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Attendees & Participants:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedEvent.attendees.map((att, i) => (
                      <span key={i} className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
                        {att}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => handleDeleteEvent(selectedEvent.id)}
                className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition cursor-pointer"
              >
                Delete Event
              </button>
              <button
                onClick={() => setSelectedEvent(null)}
                className="px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE NEW EVENT MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 border border-slate-200 relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                  <CalendarIcon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Create Google Calendar Event</h3>
                  <p className="text-xs text-slate-500 font-medium">Add company event, meeting, or reminder</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEventSubmit} className="space-y-4 text-xs font-semibold">
              <div className="space-y-1">
                <label className="text-slate-700 font-bold block">Event Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Q3 Sales Sync & Bonus Review"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-700 font-bold block">Event Date *</label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-700 font-bold block">Time Slot</label>
                  <input
                    type="text"
                    placeholder="e.g. 10:00 AM - 11:30 AM"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-700 font-bold block">Event Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none cursor-pointer"
                  >
                    <option value="Meeting">Meeting / Sync (Blue)</option>
                    <option value="Payroll">Payroll Disbursement (Green)</option>
                    <option value="Holiday">Company Holiday (Purple)</option>
                    <option value="Birthday">Birthday / Event (Orange)</option>
                    <option value="Deadline">Deadline / Tax Filing (Red)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-700 font-bold block">Location / Meeting Link</label>
                  <input
                    type="text"
                    placeholder="e.g. Google Meet / Room 301"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-700 font-bold block">Description / Notes</label>
                <textarea
                  rows={2}
                  placeholder="Enter agenda or event details..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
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
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoogleCalendarView;
