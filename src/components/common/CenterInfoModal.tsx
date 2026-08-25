import React from 'react';
import {
  X,
  MapPin,
  Phone,
  Mail,
  Award,
  BookOpen,
  CheckCircle,
  AlertTriangle,
  HeartPulse,
  Sparkles
} from 'lucide-react';
import { CenterInfo } from '../../types';

interface CenterInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  centerInfo: CenterInfo;
}

export const CenterInfoModal: React.FC<CenterInfoModalProps> = ({
  isOpen,
  onClose,
  centerInfo,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto">
      <div
        className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-8 max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-linear-to-r from-emerald-800 to-teal-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white text-emerald-800 flex items-center justify-center text-3xl font-bold font-arabic shadow-lg shrink-0 overflow-hidden">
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
              <span className="inline-block bg-emerald-700/80 text-emerald-100 text-xs font-semibold px-2.5 py-0.5 rounded-full mb-1">
                প্রফেশনাল সুন্নাহ হিজামা কেয়ার
              </span>
              <h2 className="text-xl sm:text-2xl font-bold">
                {centerInfo.name}-এ আপনাকে স্বাগতম!
              </h2>
              <p className="text-emerald-100 text-sm mt-0.5">
                থেরাপিস্ট: <strong className="text-white">{centerInfo.therapistName}</strong> ({centerInfo.therapistTitle})
              </p>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto p-6 space-y-6 text-slate-700">
          {/* About Hijama */}
          <div className="space-y-2 bg-emerald-50/60 p-4 rounded-xl border border-emerald-200/60">
            <h3 className="text-base font-bold text-emerald-900 flex items-center gap-2">
              <HeartPulse className="w-5 h-5 text-emerald-700" />
              হিজামা (Hijamah) সম্পর্কে সংক্ষিপ্ত পরিচিতি
            </h3>
            <p className="text-sm leading-relaxed text-slate-700">
              {centerInfo.aboutHijama}
            </p>
          </div>

          {/* Authentic Hadiths with exact sources */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-700" />
              হিজামার ঐতিহাসিক ও ধর্মীয় গুরুত্ব (যাচাইকৃত বিশুদ্ধ হাদিস)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {centerInfo.hadiths.map((h) => (
                <div
                  key={h.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                      {h.source}
                    </span>
                    {h.hadithNumber && (
                      <span className="text-[11px] text-slate-500 font-medium">
                        {h.hadithNumber}
                      </span>
                    )}
                  </div>
                  {h.arabicText && (
                    <p className="text-sm font-arabic text-slate-800 leading-relaxed text-right dir-rtl">
                      {h.arabicText}
                    </p>
                  )}
                  <p className="text-xs font-medium text-slate-700 leading-relaxed">
                    “{h.bengaliTranslation}”
                  </p>
                  {h.narrator && (
                    <div className="text-[11px] text-slate-500 italic">
                      — বর্ণনাকারী: {h.narrator}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Services List */}
          <div className="space-y-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-700" />
              সেন্টারের বিশেষ সেবাসমূহ
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {centerInfo.services.map((service, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 text-sm text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200"
                >
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{service}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Safety & Precautions */}
          <div className="space-y-2 bg-amber-50 p-4 rounded-xl border border-amber-200 text-amber-950">
            <h4 className="text-sm font-bold text-amber-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-700" />
              হিজামা গ্রহণের সাধারণ সতর্কতা
            </h4>
            <ul className="text-xs space-y-1.5 list-disc list-inside text-amber-900">
              <li>হিজামা গ্রহণের ২-৩ ঘণ্টা পূর্বে ভারী খাবার পরিহার করুন (হালকা তরল খাবার ভালো)।</li>
              <li>রক্ত পাতলা করার কোনো ওষুধ বা রক্তক্ষরণজনিত সমস্যা থাকলে থেরাপিস্টকে অবশ্যই জানান।</li>
              <li>সেশনের পর পরবর্তী ২৪ ঘণ্টা গোসল ও ঠান্ডা বাতাস পরিহার করুন এবং প্রচুর পানি পান করুন।</li>
            </ul>
          </div>

          {/* Address and Contact Information */}
          <div className="bg-slate-100 p-4 rounded-xl space-y-3">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              যোগাযোগ ও চেম্বার তথ্য
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                <div>
                  <span className="font-semibold text-slate-800">ঠিকানা:</span>
                  <p className="text-slate-600 text-xs mt-0.5">{centerInfo.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                <div>
                  <span className="font-semibold text-slate-800">সিরিয়াল ও মোবাইল:</span>
                  <p className="text-emerald-700 font-bold text-sm mt-0.5">
                    {centerInfo.phone}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-sm rounded-xl cursor-pointer shadow-xs transition-colors"
          >
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
};
