import React, { useState, useMemo } from 'react';
import {
  Users,
  UserPlus,
  CalendarCheck,
  Activity,
  AlertTriangle,
  FileSpreadsheet,
  CheckCircle2,
  TrendingUp,
  Clock,
  ArrowRight,
  Sparkles,
  Phone,
  Printer,
  ShieldCheck,
  Plus,
  Eye,
  Calendar,
  Search,
  Filter,
  FileText,
  Stethoscope,
  ChevronRight,
  Pin,
  Check,
  MessageCircle,
  Download,
  Share2
} from 'lucide-react';
import {
  DashboardStats,
  Patient,
  Protocol,
  TreatmentSession,
  ClinicalNote,
  Doctor
} from '../../types';
import { ActiveTab } from '../common/Sidebar';
import { DateClockWidget } from '../common/DateClockWidget';
import { toBnDigits } from '../../utils/calendarUtils';

interface DashboardViewProps {
  stats: DashboardStats;
  recentSessions: TreatmentSession[];
  patients: Patient[];
  protocols: Protocol[];
  notes: ClinicalNote[];
  doctors: Doctor[];
  setActiveTab: (tab: ActiveTab) => void;
  onOpenSearch: () => void;
  onSelectPatient: (patient: Patient) => void;
  onPrintSession: (session: TreatmentSession) => void;
  onAddQuickNote?: (title: string, content: string) => void;
  canInstallPwa?: boolean;
  onInstallPwa?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  stats,
  recentSessions,
  patients,
  protocols,
  notes,
  doctors,
  setActiveTab,
  onOpenSearch,
  onSelectPatient,
  onPrintSession,
  onAddQuickNote,
  canInstallPwa,
  onInstallPwa,
}) => {
  // Date filtering state for daily sessions/patients
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>(todayStr);
  const [dateFilterMode, setDateFilterMode] = useState<'today' | 'yesterday' | 'all' | 'custom'>('today');

  // Quick note modal/inline state
  const [quickNoteTitle, setQuickNoteTitle] = useState('');
  const [quickNoteContent, setQuickNoteContent] = useState('');
  const [showQuickNoteBox, setShowQuickNoteBox] = useState(false);
  const [activeStatFilter, setActiveStatFilter] = useState<'all' | 'new' | 'returning' | 'today' | 'sessions'>('all');

  // Calculate accurate real-time stats from database arrays
  const activePatients = useMemo(() => patients.filter((p) => !p.isArchived), [patients]);

  const currentMonthPrefix = todayStr.substring(0, 7); // YYYY-MM
  const newPatientsThisMonth = useMemo(
    () =>
      activePatients.filter((p) => p.createdAt && p.createdAt.startsWith(currentMonthPrefix)).length ||
      stats.newPatientsThisMonth ||
      activePatients.length,
    [activePatients, currentMonthPrefix, stats.newPatientsThisMonth]
  );

  const returningPatientsCount = useMemo(() => {
    // Patients who have more than 1 session
    const patientSessionCounts: Record<string, number> = {};
    recentSessions.forEach((s) => {
      patientSessionCounts[s.patientId] = (patientSessionCounts[s.patientId] || 0) + 1;
    });
    const returning = Object.values(patientSessionCounts).filter((c) => c > 1).length;
    return returning || Math.max(0, activePatients.length - newPatientsThisMonth);
  }, [recentSessions, activePatients, newPatientsThisMonth]);

  const todaySessions = useMemo(
    () => recentSessions.filter((s) => s.date === todayStr),
    [recentSessions, todayStr]
  );

  // Filtered sessions based on date picker
  const filteredSessions = useMemo(() => {
    if (dateFilterMode === 'all') return recentSessions;
    if (dateFilterMode === 'today') return recentSessions.filter((s) => s.date === todayStr);
    if (dateFilterMode === 'yesterday') {
      const d = new Date();
      d.setDate(d.getDate() - 1);
      const yStr = d.toISOString().split('T')[0];
      return recentSessions.filter((s) => s.date === yStr);
    }
    return recentSessions.filter((s) => s.date === selectedDateFilter);
  }, [recentSessions, dateFilterMode, selectedDateFilter, todayStr]);

  const handleQuickNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickNoteTitle.trim() || !quickNoteContent.trim()) return;
    if (onAddQuickNote) {
      onAddQuickNote(quickNoteTitle, quickNoteContent);
    }
    setQuickNoteTitle('');
    setQuickNoteContent('');
    setShowQuickNoteBox(false);
  };

  const statCards = [
    {
      id: 'total_patients',
      title: 'মোট নিবন্ধিত রোগী',
      value: toBnDigits(activePatients.length || stats.totalPatients),
      sub: 'সিস্টেমে সর্বমোট সক্রিয় রোগী',
      icon: Users,
      color: 'from-emerald-600 to-teal-700',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-800',
      borderColor: 'border-emerald-200',
      action: () => setActiveTab('patients'),
    },
    {
      id: 'new_patients',
      title: 'নতুন রোগী (চলতি মাস)',
      value: toBnDigits(newPatientsThisMonth),
      sub: 'প্রথমবার হিজামা গ্রহণকারী',
      icon: UserPlus,
      color: 'from-blue-600 to-indigo-700',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-800',
      borderColor: 'border-blue-200',
      action: () => setActiveTab('patients'),
    },
    {
      id: 'returning_patients',
      title: 'পুরাতন ও নিয়মিত রোগী',
      value: toBnDigits(returningPatientsCount),
      sub: 'একাধিকবার হিজামা গ্রহণকারী',
      icon: Activity,
      color: 'from-cyan-600 to-teal-700',
      bgColor: 'bg-cyan-50',
      textColor: 'text-cyan-800',
      borderColor: 'border-cyan-200',
      action: () => setActiveTab('patients'),
    },
    {
      id: 'today_sessions',
      title: 'আজকের সেশন ও রোগী',
      value: toBnDigits(todaySessions.length),
      sub: `${todaySessions.length > 0 ? 'আজকে সক্রিয়' : 'আজকের নির্ধারিত সেশন'}`,
      icon: Clock,
      color: 'from-amber-600 to-orange-700',
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-800',
      borderColor: 'border-amber-200',
      action: () => {
        setDateFilterMode('today');
        setSelectedDateFilter(todayStr);
      },
    },
    {
      id: 'total_treatments',
      title: 'মোট চিকিৎসা সম্পন্ন',
      value: toBnDigits(recentSessions.length || stats.completedTreatmentsTotal),
      sub: 'সর্বমোট সফল হিজামা রেকর্ড',
      icon: CheckCircle2,
      color: 'from-emerald-700 to-green-800',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-900',
      borderColor: 'border-emerald-300',
      action: () => setDateFilterMode('all'),
    },
    {
      id: 'pending_followups',
      title: 'Follow-up প্রয়োজন',
      value: toBnDigits(stats.pendingFollowupsCount),
      sub: 'রোগীর অগ্রগতি নিরীক্ষা কল',
      icon: CalendarCheck,
      color: 'from-purple-600 to-pink-700',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-800',
      borderColor: 'border-purple-200',
      action: () => setActiveTab('followups'),
    },
    {
      id: 'doctor_directory',
      title: 'ডাক্তার ডিরেক্টরি',
      value: toBnDigits(doctors.length),
      sub: 'বিশেষজ্ঞ রেফারাল নেটওয়ার্ক',
      icon: Stethoscope,
      color: 'from-teal-600 to-emerald-700',
      bgColor: 'bg-teal-50',
      textColor: 'text-teal-800',
      borderColor: 'border-teal-200',
      action: () => setActiveTab('doctors'),
    },
    {
      id: 'clinical_notes',
      title: 'ক্লিনিক্যাল নোটবুক',
      value: toBnDigits(notes.length),
      sub: 'পথ্য, সতর্কতা ও পরামর্শ',
      icon: FileText,
      color: 'from-rose-600 to-red-700',
      bgColor: 'bg-rose-50',
      textColor: 'text-rose-800',
      borderColor: 'border-rose-200',
      action: () => setActiveTab('notes'),
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* 1. Real-time Dynamic Clock & Triple Date Banner (Bengali, Arabic Hijri, English) */}
      <DateClockWidget
        variant="dashboard"
        onSelectDateFilter={(dateStr) => {
          setSelectedDateFilter(dateStr);
          setDateFilterMode('custom');
        }}
      />

      {/* 2. PWA App Install Banner if available */}
      {canInstallPwa && onInstallPwa && (
        <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-lg border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 shrink-0">
              <Download className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-white">
                অ্যাপটি আপনার ফোন অথবা কম্পিউটারে ইনস্টল করুন
              </h3>
              <p className="text-xs text-emerald-200/90 mt-0.5">
                সরাসরি হোমস্ক্রিন বা ডেস্কটপ থেকে এক ক্লিকে অফলাইনে দ্রুত ওপেন করার সুবিধা
              </p>
            </div>
          </div>

          <button
            onClick={onInstallPwa}
            className="px-5 py-2.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-md cursor-pointer transition-all active:scale-95 flex items-center justify-center gap-2 shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>এখনই ইনস্টল করুন</span>
          </button>
        </div>
      )}

      {/* 3. 8 Interactive Stat Cards Grid with direct click triggers */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-500 font-bold px-1">
          <span className="uppercase tracking-wider">প্রধান পরিসংখ্যান ও রিয়েল-টাইম তথ্য</span>
          <span className="text-[11px] text-emerald-700 font-medium">যেকোনো কার্ডে ক্লিক করে সরাসরি ফিল্টার দেখুন</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                onClick={card.action}
                className={`bg-white p-4 rounded-2xl border ${card.borderColor} shadow-xs hover:shadow-md hover:border-emerald-400 transition-all flex flex-col justify-between cursor-pointer group active:scale-98 relative overflow-hidden`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-600 group-hover:text-slate-900 transition-colors">
                    {card.title}
                  </span>
                  <div
                    className={`p-2 rounded-xl ${card.bgColor} ${card.textColor} group-hover:scale-110 transition-transform`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                <div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight font-mono">
                    {card.value}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 truncate group-hover:text-emerald-700 transition-colors">
                    {card.sub}
                  </div>
                </div>

                <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 group-hover:text-emerald-700 font-medium">
                  <span>বিস্তারিত দেখুন</span>
                  <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Quick Action Buttons Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          কুইক অ্যাকশন নেভিগেশন
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <button
            onClick={() => setActiveTab('new_patient')}
            className="flex items-center gap-2.5 p-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer active:scale-98"
          >
            <UserPlus className="w-4 h-4 text-emerald-200 shrink-0" />
            <span>+ নতুন রোগী ও সেশন</span>
          </button>

          <button
            onClick={() => setActiveTab('patients')}
            className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-800 hover:text-emerald-900 text-xs sm:text-sm font-semibold border border-slate-200 transition-all cursor-pointer"
          >
            <Users className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>পুরাতন রোগী তালিকা</span>
          </button>

          <button
            onClick={() => setActiveTab('doctors')}
            className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 hover:bg-teal-50 text-slate-800 hover:text-teal-900 text-xs sm:text-sm font-semibold border border-slate-200 transition-all cursor-pointer"
          >
            <Stethoscope className="w-4 h-4 text-teal-600 shrink-0" />
            <span>ডাক্তার ডিরেক্টরি</span>
          </button>

          <button
            onClick={() => setActiveTab('notes')}
            className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 hover:bg-purple-50 text-slate-800 hover:text-purple-900 text-xs sm:text-sm font-semibold border border-slate-200 transition-all cursor-pointer"
          >
            <FileText className="w-4 h-4 text-purple-600 shrink-0" />
            <span>ক্লিনিক্যাল নোটবুক</span>
          </button>
        </div>
      </div>

      {/* 5. Date-wise Treatment Sessions Filter & Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Interactive Treatment Sessions Table with Date Filter */}
        <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-600" />
                <span>চিকিৎসা সেশন তালিকা ও প্রেসক্রিপশন</span>
              </h3>
              <p className="text-xs text-slate-500">
                নির্বাচিত তারিখ অনুযায়ী চিকিৎসাগ্রহণকারী রোগীদের তালিকা ({toBnDigits(filteredSessions.length)}টি সেশন)
              </p>
            </div>

            {/* Date Switcher Filter Tabs */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                onClick={() => {
                  setDateFilterMode('today');
                  setSelectedDateFilter(todayStr);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  dateFilterMode === 'today'
                    ? 'bg-emerald-700 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                আজকে ({toBnDigits(todaySessions.length)})
              </button>

              <button
                onClick={() => setDateFilterMode('yesterday')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  dateFilterMode === 'yesterday'
                    ? 'bg-emerald-700 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                গতকাল
              </button>

              <button
                onClick={() => setDateFilterMode('all')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  dateFilterMode === 'all'
                    ? 'bg-emerald-700 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                সকল ({toBnDigits(recentSessions.length)})
              </button>

              {/* Custom Date Input */}
              <input
                type="date"
                value={selectedDateFilter}
                onChange={(e) => {
                  setSelectedDateFilter(e.target.value);
                  setDateFilterMode('custom');
                }}
                className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700"
              />
            </div>
          </div>

          {/* Sessions List Table */}
          {filteredSessions.length === 0 ? (
            <div className="py-10 text-center space-y-2 border border-dashed border-slate-200 rounded-xl">
              <Clock className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs font-semibold text-slate-500">
                এই তারিখে কোনো হিজামা সেশন রেকর্ড পাওয়া যায়নি।
              </p>
              <button
                onClick={() => setActiveTab('new_patient')}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-2xs cursor-pointer inline-flex items-center gap-1 mt-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>নতুন সেশন শুরু করুন</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">রোগীর নাম ও সিরিয়াল</th>
                    <th className="py-2.5 px-3">প্রধান সমস্যা ও প্রোটোকল</th>
                    <th className="py-2.5 px-3">তারিখ ও সময়</th>
                    <th className="py-2.5 px-3">পয়েন্ট ও কাপ</th>
                    <th className="py-2.5 px-3 text-right">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredSessions.map((s) => {
                    const matchedPatient = patients.find((p) => p.id === s.patientId);
                    return (
                      <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-3">
                          <button
                            onClick={() => {
                              if (matchedPatient) onSelectPatient(matchedPatient);
                            }}
                            className="text-left font-bold text-slate-900 hover:text-emerald-700 transition-colors cursor-pointer"
                          >
                            {s.patientName}
                          </button>
                          <div className="text-xs text-slate-500">
                            সিরিয়াল: #{s.serialNo}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-semibold text-slate-800">
                            {s.mainComplaint}
                          </div>
                          <div className="text-xs text-emerald-700">
                            {s.selectedProtocolName || 'কাস্টম প্রোটোকল'}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-xs text-slate-600 font-mono">
                          <div>{s.date}</div>
                          <div className="text-slate-400">{s.time}</div>
                        </td>
                        <td className="py-3 px-3">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            {toBnDigits(s.cupsUsedCount)}টি কাপ
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => onPrintSession(s)}
                              title="প্রেসক্রিপশন ও রিপোর্ট প্রিন্ট"
                              className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-800 transition-colors cursor-pointer inline-flex items-center gap-1 text-xs font-bold"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">প্রেসক্রিপশন</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column (4 cols): Pinned Clinical Notes & Quick Doctor Contacts */}
        <div className="lg:col-span-4 space-y-6">
          {/* Quick Notes Scratchpad Box */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-purple-600" />
                <span>থেরাপিস্ট নোটবুক</span>
              </h3>
              <button
                onClick={() => setShowQuickNoteBox(!showQuickNoteBox)}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer"
              >
                {showQuickNoteBox ? 'বাতিল' : '+ দ্রুত নোট'}
              </button>
            </div>

            {/* Quick Add Note Inline Form */}
            {showQuickNoteBox && (
              <form onSubmit={handleQuickNoteSubmit} className="p-3 bg-purple-50/60 rounded-xl border border-purple-200 space-y-2 text-xs">
                <input
                  type="text"
                  placeholder="নোটের শিরোনাম..."
                  value={quickNoteTitle}
                  onChange={(e) => setQuickNoteTitle(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white rounded-lg border border-purple-200 text-xs font-semibold"
                  required
                />
                <textarea
                  placeholder="বিবরণ লিখুন..."
                  rows={2}
                  value={quickNoteContent}
                  onChange={(e) => setQuickNoteContent(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white rounded-lg border border-purple-200 text-xs"
                  required
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowQuickNoteBox(false)}
                    className="px-2.5 py-1 text-slate-500 font-semibold cursor-pointer"
                  >
                    বন্ধ
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1 bg-purple-700 hover:bg-purple-800 text-white rounded-lg font-bold shadow-2xs cursor-pointer"
                  >
                    সংরক্ষণ
                  </button>
                </div>
              </form>
            )}

            {/* Pinned / Latest Notes */}
            <div className="space-y-2">
              {notes.slice(0, 3).map((note) => (
                <div
                  key={note.id}
                  className="p-3 rounded-xl bg-slate-50 hover:bg-emerald-50/50 border border-slate-200/80 transition-colors space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-800 truncate">
                      {note.title}
                    </span>
                    {note.isPinned && (
                      <Pin className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                    {note.content}
                  </p>
                </div>
              ))}

              <button
                onClick={() => setActiveTab('notes')}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer text-center block"
              >
                সব নোট দেখুন ({toBnDigits(notes.length)}টি)
              </button>
            </div>
          </div>

          {/* Quick Doctor Referral Contacts */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <Stethoscope className="w-4 h-4 text-emerald-600" />
                <span>ডাক্তারদের দ্রুত যোগাযোগ</span>
              </h3>
              <button
                onClick={() => setActiveTab('doctors')}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer"
              >
                ডিরেক্টরি
              </button>
            </div>

            <div className="space-y-2">
              {doctors.slice(0, 3).map((doc) => (
                <div
                  key={doc.id}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-xs text-slate-900 truncate">
                      {doc.name}
                    </div>
                    <div className="text-[10px] text-emerald-700 truncate">
                      {doc.specialtyBn}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <a
                      href={`tel:${doc.phone}`}
                      title="কল করুন"
                      className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={`https://wa.me/${(doc.whatsapp || doc.phone).replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="হোয়াটসঅ্যাপ মেসেজ"
                      className="p-1.5 rounded-lg bg-teal-100 text-teal-800 hover:bg-teal-200 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top complaints */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <span>সর্বাধিক চিকিৎসা নেওয়া সমস্যা</span>
            </h3>

            <div className="space-y-2.5">
              {stats.topComplaints.map((item, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-700 truncate">{item.complaint}</span>
                    <span className="text-emerald-700 font-bold">{toBnDigits(item.count)} সেশন</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full"
                      style={{
                        width: `${Math.min(100, (item.count / 20) * 100)}%`,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
