import React, { useState } from 'react';
import {
  UserPlus,
  Briefcase,
  Search,
  Plus,
  CheckCircle2,
  Clock,
  ChevronRight,
  FileText,
  Mail,
  Phone,
  X
} from 'lucide-react';

interface Candidate {
  id: string;
  name: string;
  roleApplied: string;
  department: string;
  email: string;
  experience: string;
  stage: 'Applied' | 'Screening' | 'Interview' | 'Offer Sent' | 'Hired';
  rating: number; // 1-5
  avatar: string;
}

const INITIAL_CANDIDATES: Candidate[] = [
  {
    id: 'CAN-101',
    name: 'Marcus Brody',
    roleApplied: 'Senior React Developer',
    department: 'Engineering',
    email: 'marcus.brody@gmail.com',
    experience: '6 Years',
    stage: 'Interview',
    rating: 4.8,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'CAN-102',
    name: 'Chloe Bennett',
    roleApplied: 'Growth Marketing Lead',
    department: 'Marketing',
    email: 'chloe.bennett@yahoo.com',
    experience: '4 Years',
    stage: 'Offer Sent',
    rating: 4.9,
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'CAN-103',
    name: 'Daniel Kim',
    roleApplied: 'Senior Accountant',
    department: 'Finance',
    email: 'daniel.kim@outlook.com',
    experience: '8 Years',
    stage: 'Screening',
    rating: 4.5,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'CAN-104',
    name: 'Sofia Rodriguez',
    roleApplied: 'Talent Acquisition Partner',
    department: 'HR',
    email: 'sofia.rodriguez@gmail.com',
    experience: '5 Years',
    stage: 'Applied',
    rating: 4.2,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  },
];

export const RecruitmentView: React.FC = () => {
  const [candidates, setCandidates] = useState<Candidate[]>(INITIAL_CANDIDATES);
  const [selectedStage, setSelectedStage] = useState('All');
  const [showPostModal, setShowPostModal] = useState(false);

  // New Job Form State
  const [jobTitle, setJobTitle] = useState('');
  const [dept, setDept] = useState('Engineering');
  const [minSalary, setMinSalary] = useState('90000');

  const STAGES: Candidate['stage'][] = ['Applied', 'Screening', 'Interview', 'Offer Sent', 'Hired'];

  const handleAdvanceStage = (id: string) => {
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const currentIndex = STAGES.indexOf(c.stage);
          const nextStage = STAGES[Math.min(currentIndex + 1, STAGES.length - 1)];
          return { ...c, stage: nextStage };
        }
        return c;
      })
    );
  };

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle) return;
    alert(`Successfully published open role: "${jobTitle}" in ${dept}!`);
    setShowPostModal(false);
    setJobTitle('');
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-slate-900 tracking-tight">
            Recruitment & Candidate Pipeline
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track job postings, candidate applications, interview schedules, and hiring offers.
          </p>
        </div>

        <button
          onClick={() => setShowPostModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 transition cursor-pointer"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>Post Open Role</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-400">Open Job Requisitions</span>
          <div className="text-2xl font-extrabold text-slate-900">8 Active Roles</div>
          <div className="text-[11px] font-bold text-emerald-600">2 Urgent openings</div>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-400">Total Applicants This Month</span>
          <div className="text-2xl font-extrabold text-slate-900">142 Candidates</div>
          <div className="text-[11px] text-slate-400">+18% vs last month</div>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-400">Interviews Scheduled</span>
          <div className="text-2xl font-extrabold text-blue-600">14 Candidates</div>
          <div className="text-[11px] font-bold text-blue-500">This week</div>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-400">Offers Accepted</span>
          <div className="text-2xl font-extrabold text-emerald-600">4 New Hires</div>
          <div className="text-[11px] font-bold text-emerald-600">Onboarding in April</div>
        </div>
      </div>

      {/* KANBAN/STAGES BOARD */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900">Candidate Pipeline Stages</h2>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {STAGES.map((stage) => {
            const stageCandidates = candidates.filter((c) => c.stage === stage);
            return (
              <div
                key={stage}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-3 min-h-[380px] flex flex-col"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
                  <span className="font-extrabold text-xs text-slate-800">{stage}</span>
                  <span className="bg-white text-slate-700 font-bold text-[10px] px-2 py-0.5 rounded-full border border-slate-200">
                    {stageCandidates.length}
                  </span>
                </div>

                {/* Cards */}
                <div className="space-y-3 flex-1 overflow-y-auto">
                  {stageCandidates.map((cand) => (
                    <div
                      key={cand.id}
                      className="rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-xs space-y-2.5 text-xs hover:border-blue-300 transition"
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          src={cand.avatar}
                          alt={cand.name}
                          className="h-7 w-7 rounded-full object-cover"
                        />
                        <div className="truncate">
                          <h4 className="font-bold text-slate-900 truncate">{cand.name}</h4>
                          <p className="text-[10px] text-slate-400 truncate">{cand.roleApplied}</p>
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-500 space-y-1 pt-1 border-t border-slate-100">
                        <div className="flex justify-between">
                          <span>Experience:</span>
                          <span className="font-semibold text-slate-800">{cand.experience}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Score:</span>
                          <span className="font-bold text-amber-500">★ {cand.rating}</span>
                        </div>
                      </div>

                      {stage !== 'Hired' && (
                        <button
                          onClick={() => handleAdvanceStage(cand.id)}
                          className="w-full mt-1 inline-flex items-center justify-center gap-1 rounded-lg bg-blue-50 py-1 text-[10px] font-bold text-blue-600 hover:bg-blue-600 hover:text-white transition cursor-pointer"
                        >
                          <span>Advance Stage</span>
                          <ChevronRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* POST OPEN ROLE MODAL */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 text-slate-900 shadow-2xl border border-slate-200">
            <h3 className="text-lg font-extrabold text-slate-900">Post New Job Opening</h3>
            <p className="mt-0.5 text-xs text-slate-500">Publish open role to corporate careers portal.</p>

            <form onSubmit={handleCreateJob} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Job Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Frontend Engineer"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Department</label>
                <select
                  value={dept}
                  onChange={(e) => setDept(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none cursor-pointer"
                >
                  <option value="Engineering">Engineering</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Sales">Sales</option>
                  <option value="HR">HR</option>
                  <option value="Finance">Finance</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Target Base Salary ($/yr)</label>
                <input
                  type="number"
                  value={minSalary}
                  onChange={(e) => setMinSalary(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="pt-3 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="rounded-xl bg-slate-100 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2 font-bold text-white shadow-md hover:bg-blue-700 cursor-pointer"
                >
                  Publish Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
