import React, { useState } from 'react';
import {
  CalendarCheck,
  Phone,
  CheckCircle2,
  Clock,
  MessageSquare,
  Sparkles,
  Search,
  User,
  Star
} from 'lucide-react';
import { FollowUpRecord, Patient } from '../../types';

interface FollowUpManagerProps {
  followups: FollowUpRecord[];
  patients: Patient[];
  onUpdateFollowup: (followupId: string, data: Partial<FollowUpRecord>) => void;
}

export const FollowUpManager: React.FC<FollowUpManagerProps> = ({
  followups,
  patients,
  onUpdateFollowup,
}) => {
  const [selectedFollowup, setSelectedFollowup] = useState<FollowUpRecord | null>(
    followups[0] || null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [callStatus, setCallStatus] = useState<string>('contacted');
  const [improvementScore, setImprovementScore] = useState<number>(8);
  const [patientFeedback, setPatientFeedback] = useState('ব্যথা প্রায় ৭০% কমেছে। শরীর হালকা লাগছে।');
  const [isCompleted, setIsCompleted] = useState(false);

  const handleSaveFollowup = () => {
    if (!selectedFollowup) return;
    onUpdateFollowup(selectedFollowup.id, {
      status: isCompleted ? 'completed' : 'pending',
      improvementScore,
      patientFeedback,
      callNotes: `থেরাপিস্ট কল করেছেন। রোগীর রেসপন্স স্কোর: ${improvementScore}/১০।`,
    });
    alert('ফলো-আপ তথ্য সফলভাবে আপডেট হয়েছে!');
  };

  const filteredFollowups = followups.filter((f) => {
    const q = searchQuery.toLowerCase();
    return (
      f.patientName.toLowerCase().includes(q) ||
      f.phone.includes(q) ||
      f.dueDate.includes(q)
    );
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-emerald-600" />
            পোস্ট-ট্রিটমেন্ট ফলো-আপ ম্যানেজার ({followups.length})
          </h2>
          <p className="text-xs text-slate-500">
            হিজামা সেশনের পর রোগীর শারীরিক অগ্রগতি, উপশম ও পরবর্তী সেশন শিডিউল।
          </p>
        </div>

        <div className="w-full sm:w-64 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="রোগী বা ফোন নম্বর..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>
      </div>

      {/* Grid: Followup List & Logger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* List */}
        <div className="lg:col-span-5 space-y-3">
          {filteredFollowups.map((f) => {
            const isSelected = selectedFollowup?.id === f.id;
            return (
              <div
                key={f.id}
                onClick={() => {
                  setSelectedFollowup(f);
                  setImprovementScore(f.improvementScore || 8);
                  setPatientFeedback(f.patientFeedback || '');
                  setIsCompleted(f.status === 'completed');
                }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer bg-white ${
                  isSelected
                    ? 'border-emerald-600 ring-2 ring-emerald-500/20 shadow-md bg-emerald-50/20'
                    : 'border-slate-200 hover:border-emerald-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-sm">
                    {f.patientName}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      f.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {f.status === 'completed' ? 'সম্পন্ন' : 'বকেয়া'}
                  </span>
                </div>

                <div className="text-xs text-slate-600 mt-1 flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{f.phone}</span>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>নির্ধারিত তারিখ: {f.dueDate}</span>
                  {f.improvementScore && (
                    <span className="font-semibold text-emerald-700">
                      অগ্রগতি: {f.improvementScore}/১০
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Logger */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          {selectedFollowup ? (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {selectedFollowup.patientName} - ফলো-আপ লগ
                  </h3>
                  <p className="text-xs text-slate-500">
                    মোবাইল: {selectedFollowup.phone} • নির্ধারিত তারিখ: {selectedFollowup.dueDate}
                  </p>
                </div>

                <a
                  href={`tel:${selectedFollowup.phone}`}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>সরাসরি কল দিন</span>
                </a>
              </div>

              {/* Improvement Scale */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 uppercase tracking-wider">
                  <span>রোগীর উপশম ও উন্নতির রেটিং:</span>
                  <span className="text-emerald-700 text-sm font-extrabold">
                    {improvementScore} / ১০
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={improvementScore}
                  onChange={(e) => setImprovementScore(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>১ (কোনো পরিবর্তন নেই)</span>
                  <span>৫ (৫০% উন্নতি)</span>
                  <span>১০ (সম্পূর্ণ সুস্থ)</span>
                </div>
              </div>

              {/* Feedback */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  রোগীর মতামত ও অভিজ্ঞতা
                </label>
                <textarea
                  rows={3}
                  value={patientFeedback}
                  onChange={(e) => setPatientFeedback(e.target.value)}
                  placeholder="রোগীর শারীরিক অনুভূতি, ব্যথা হ্রাস বা কোনো সমস্যা..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              {/* Checkbox completed */}
              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer text-xs font-semibold text-slate-800">
                <input
                  type="checkbox"
                  checked={isCompleted}
                  onChange={(e) => setIsCompleted(e.target.checked)}
                  className="rounded text-emerald-600"
                />
                <span>এই ফলো-আপ কলটি সফলভাবে সম্পন্ন হয়েছে হিসেবে চিহ্নিত করুন</span>
              </label>

              <button
                onClick={handleSaveFollowup}
                className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer shadow-md shadow-emerald-700/20"
              >
                ফলো-আপ সংরক্ষণ করুন
              </button>
            </div>
          ) : (
            <div className="text-center py-16 text-slate-400">
              ফলো-আপ নির্বাচন করুন
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
