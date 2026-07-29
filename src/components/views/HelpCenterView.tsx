import React, { useState } from 'react';
import {
  HelpCircle,
  Search,
  BookOpen,
  MessageSquare,
  FileText,
  ChevronDown,
  ChevronUp,
  Send,
  CheckCircle2
} from 'lucide-react';

const FAQS = [
  {
    q: 'How is performance bonus calculated in LeadInc HR?',
    a: 'Performance bonuses are calculated based on quarterly KPI completion percentages and 5-star manager ratings. Ratings above 4.5★ qualify for maximum tier bonuses (up to 15% of annual base salary).',
  },
  {
    q: 'What is the perfect attendance bonus multiplier?',
    a: 'Employees who maintain a 100% on-time attendance record in a single calendar month receive an automatic +5% bonus multiplier added directly to their monthly payroll slip.',
  },
  {
    q: 'How do I approve or reject pending leave requests?',
    a: 'Navigate to "Attendance & Leave" from the left menu bar, click on the "Leave Requests Queue" tab, and click "Approve" or "Reject" on any pending employee request card.',
  },
  {
    q: 'Can employees download their digital W-2 or monthly payslips?',
    a: 'Yes, under the "Payroll" tab, clicking the download icon next to any employee transaction generates a verified corporate payslip in PDF format.',
  },
];

export const HelpCenterView: React.FC = () => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMsg, setTicketMsg] = useState('');
  const [ticketSent, setTicketSent] = useState(false);

  const handleSendTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject || !ticketMsg) return;
    setTicketSent(true);
    setTimeout(() => {
      setTicketSent(false);
      setTicketSubject('');
      setTicketMsg('');
    }, 4000);
  };

  const filteredFaqs = FAQS.filter(
    (f) =>
      f.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.a.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-[28px] font-extrabold text-slate-900 tracking-tight">
          Help Center & Support Desk
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Access corporate HR knowledge base guidelines, payroll policies, and submit technical support tickets.
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search FAQs, policy documents, attendance rules..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-xs text-slate-900 shadow-sm focus:border-blue-600 focus:outline-none"
        />
      </div>

      {/* FAQ Accordion */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <BookOpen className="h-5 w-5 text-blue-600" />
          <h2 className="text-sm font-extrabold text-slate-900">Frequently Asked Questions</h2>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredFaqs.map((faq, idx) => {
            const isOpen = expandedIndex === idx;
            return (
              <div key={idx} className="py-3">
                <button
                  onClick={() => setExpandedIndex(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between text-left font-bold text-xs text-slate-900 hover:text-blue-600 transition cursor-pointer"
                >
                  <span>{faq.q}</span>
                  {isOpen ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                </button>
                {isOpen && <p className="mt-2 text-xs text-slate-500 leading-relaxed pl-1">{faq.a}</p>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Contact Support Ticket Form */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <MessageSquare className="h-5 w-5 text-purple-600" />
          <h2 className="text-sm font-extrabold text-slate-900">Submit HR Support Ticket</h2>
        </div>

        {ticketSent ? (
          <div className="p-4 bg-emerald-50 text-emerald-800 rounded-xl flex items-center gap-2 text-xs font-bold">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            Support ticket created successfully! HR Specialist will respond within 2 business hours.
          </div>
        ) : (
          <form onSubmit={handleSendTicket} className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Issue Subject</label>
              <input
                type="text"
                required
                placeholder="e.g. Discrepancy in overtime bonus payout"
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Description</label>
              <textarea
                rows={3}
                required
                placeholder="Describe your question or issue in detail..."
                value={ticketMsg}
                onChange={(e) => setTicketMsg(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white shadow-md hover:bg-blue-700 transition cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Submit Ticket</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
