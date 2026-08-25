import React from 'react';
import {
  Printer,
  X,
  Phone,
  MapPin,
  Calendar,
  User,
  Heart,
  CheckCircle,
  Clock,
  Sparkles,
  Download
} from 'lucide-react';
import { CenterInfo, HijamaPoint, Patient, TreatmentSession } from '../../types';

interface PrintableReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: TreatmentSession | null;
  patient?: Patient | null;
  centerInfo: CenterInfo;
  points: HijamaPoint[];
}

export const PrintableReportModal: React.FC<PrintableReportModalProps> = ({
  isOpen,
  onClose,
  session,
  patient,
  centerInfo,
  points,
}) => {
  if (!isOpen || !session) return null;

  const handlePrint = () => {
    window.print();
  };

  const selectedPointObjects = points.filter((p) =>
    session.selectedPointIds.includes(p.id)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150">
      {/* Container - only printable report will show in print preview */}
      <div
        className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-6 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Action Topbar (Hidden during print) */}
        <div className="p-4 bg-slate-800 text-white flex items-center justify-between no-print">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-emerald-400" />
            <span className="font-bold text-sm sm:text-base">
              হিজামা প্রেসক্রিপশন ও ক্লিনিক্যাল রিপোর্ট
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>প্রিন্ট করুন (Print A4)</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Report Document (A4 format styled) */}
        <div className="p-8 sm:p-12 overflow-y-auto printable-report bg-white text-slate-900 font-sans space-y-6">
          {/* Clinic Official Letterhead */}
          <div className="border-b-2 border-emerald-800 pb-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-800 text-white flex items-center justify-center text-3xl font-bold font-arabic shadow-md overflow-hidden shrink-0">
                {centerInfo.logoUrl ? (
                  <img
                    src={centerInfo.logoUrl}
                    alt={centerInfo.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  'ح'
                )}
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 tracking-tight">
                  {centerInfo.name}
                </h1>
                <p className="text-xs text-emerald-800 font-semibold mt-0.5">
                  প্রফেশনাল সুন্নাহ কাপিং ও ন্যাচারাল হিলিং থেরাপি
                </p>
                <p className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-2">
                  <span>
                    থেরাপিস্ট: <strong>{centerInfo.therapistName}</strong> ({centerInfo.therapistTitle})
                  </span>
                  <span>•</span>
                  <span>মোবাইল: <strong>{centerInfo.phone}</strong></span>
                </p>
              </div>
            </div>

            <div className="text-right text-xs text-slate-500 hidden sm:block">
              <div className="font-bold text-slate-800">প্রেসক্রিপশন ও সেশন স্লিপ</div>
              <div>তারিখ: {session.date}</div>
              <div>সময়: {session.time}</div>
            </div>
          </div>

          {/* Address Strip */}
          <div className="text-[11px] text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/70 flex items-center justify-between">
            <span>চেম্বার: {centerInfo.address}</span>
            <span>সিরিয়াল নং: #{session.serialNo}</span>
          </div>

          {/* Patient Details Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-emerald-50/50 border border-emerald-200 text-xs">
            <div>
              <span className="text-slate-500">রোগীর নাম:</span>
              <div className="font-bold text-slate-900 text-sm mt-0.5">
                {session.patientName}
              </div>
            </div>

            <div>
              <span className="text-slate-500">বয়স ও লিঙ্গ:</span>
              <div className="font-semibold text-slate-900 mt-0.5">
                {patient ? `${patient.age} বছর • ${patient.gender === 'male' ? 'পুরুষ' : 'মহিলা'}` : 'যাচাইকৃত'}
              </div>
            </div>

            <div>
              <span className="text-slate-500">মোবাইল:</span>
              <div className="font-semibold text-slate-900 mt-0.5">
                {patient?.phone || '০১৮৭৬৪৫৯৫৪৫'}
              </div>
            </div>

            <div>
              <span className="text-slate-500">ঠিকানা:</span>
              <div className="font-semibold text-slate-900 mt-0.5 truncate">
                {patient?.address || 'চাঁদপুর'}
              </div>
            </div>
          </div>

          {/* Assessment & Protocol Applied */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-700"></span>
                প্রধান স্বাস্থ্য সমস্যা ও প্রযুক্ত প্রোটোকল
              </h3>
              <span className="text-xs font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                সেশন #{session.sessionNumber}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                <span className="text-slate-500 font-semibold">প্রধান অভিযোগ (Chief Complaint):</span>
                <p className="font-bold text-slate-800 text-sm">
                  {session.mainComplaint}
                </p>
                <p className="text-slate-500 text-[11px]">
                  স্থায়িত্ব: {session.medicalHistorySnapshot?.duration || 'চলমান'} • তীব্রতা: {session.medicalHistorySnapshot?.severity || 'মাঝারি'}
                </p>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                <span className="text-slate-500 font-semibold">প্রযুক্ত সুন্নাহ প্রোটোকল:</span>
                <p className="font-bold text-emerald-800 text-sm">
                  {session.selectedProtocolName}
                </p>
                <p className="text-slate-500 text-[11px]">
                  পদ্ধতি: {session.cuppingTechnique} ({session.cupsUsedCount}টি কাপ)
                </p>
              </div>
            </div>
          </div>

          {/* Hijama Points Grid */}
          <div className="space-y-2">
            <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
              প্রযুক্ত হিজামা পয়েন্টসমূহ (Hijama Points):
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {selectedPointObjects.map((pt) => (
                <div
                  key={pt.id}
                  className="p-2 rounded-lg border border-slate-200 bg-slate-50 text-xs space-y-0.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.2 rounded text-[11px]">
                      #{pt.number}
                    </span>
                    {pt.isSunnah && (
                      <span className="text-[10px] text-teal-800 font-semibold">
                        সুন্নাহ
                      </span>
                    )}
                  </div>
                  <div className="font-semibold text-slate-800 truncate">
                    {pt.nameBn}
                  </div>
                  {pt.nameAr && (
                    <div className="text-[11px] text-slate-500 font-arabic">
                      {pt.nameAr}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Clinical Notes & Aftercare Instructions */}
          <div className="space-y-3">
            <div className="p-3.5 bg-emerald-50/70 rounded-xl border border-emerald-200 text-xs space-y-1.5">
              <h4 className="font-bold text-emerald-900 flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-700" />
                সেশন-পরবর্তী পালনীয় দিকনির্দেশনা (Aftercare Instructions):
              </h4>
              <p className="text-emerald-950 leading-relaxed whitespace-pre-line text-[11px] font-medium">
                {session.aftercareInstructionsBn ||
                  '১. পরবর্তী ২৪ ঘণ্টা গোসল বা পানিতে ভেজানো থেকে বিরত থাকুন।\n২. প্রচুর উষ্ণ পানি বা মধুর শরবত পান করুন।\n৩. ভারী কাজ ও অতিরিক্ত পরিশ্রম পরিহার করুন।'}
              </p>
            </div>

            {session.treatmentNotes && (
              <div className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                <strong>থেরাপিউটিক নোট:</strong> {session.treatmentNotes}
              </div>
            )}
          </div>

          {/* Follow-up Date */}
          {session.followUpDate && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 flex items-center justify-between text-xs">
              <span className="font-bold flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-amber-700" />
                পরবর্তী ফলো-আপ বা সেশনের সম্ভাব্য তারিখ:
              </span>
              <span className="font-extrabold text-sm text-amber-900 bg-white px-2.5 py-1 rounded-md border border-amber-300">
                {session.followUpDate}
              </span>
            </div>
          )}

          {/* Hadith Quote Footer */}
          <div className="p-3 bg-slate-50 rounded-xl text-center space-y-1 text-xs text-slate-600 border border-slate-200">
            <p className="italic font-medium">
              “তোমরা যেসব মাধ্যমে চিকিৎসা গ্রহণ করো, তার মধ্যে হিজামাই সর্বোত্তম।”
            </p>
            <p className="text-[10px] text-slate-400">
              — সহীহ বুখারী: ৫৬৯৬, সহীহ মুসলিম: ১৫৭৭
            </p>
          </div>

          {/* Therapist Signature & Stamp Line */}
          <div className="pt-6 flex justify-between items-end border-t border-slate-200 text-xs">
            <div className="text-[11px] text-slate-400">
              কম্পিউটার জেনারেটেড ও থেরাপিস্ট কর্তৃক সত্যায়িত কপি
            </div>

            <div className="text-center space-y-1">
              <div className="w-44 border-b border-slate-400 pb-8 text-emerald-800 font-arabic text-sm">
                مُحمّد عبدالله
              </div>
              <div className="font-bold text-slate-800">
                {centerInfo.therapistName}
              </div>
              <div className="text-[10px] text-slate-500">
                থেরাপিস্ট ও ক্লিনিক্যাল কনসালট্যান্ট
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
