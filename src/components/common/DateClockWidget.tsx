import React, { useState, useEffect } from 'react';
import {
  Clock,
  Calendar,
  Sparkles,
  Moon,
  Sun,
  ChevronDown,
  Info,
  CalendarDays
} from 'lucide-react';
import {
  getBanglaDate,
  getHijriDate,
  toBnDigits,
  BN_DAYS
} from '../../utils/calendarUtils';

interface DateClockWidgetProps {
  variant?: 'compact' | 'dashboard' | 'banner';
  className?: string;
  onSelectDateFilter?: (dateStr: string) => void;
}

export const DateClockWidget: React.FC<DateClockWidgetProps> = ({
  variant = 'dashboard',
  className = '',
  onSelectDateFilter,
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [hijriOffset, setHijriOffset] = useState<number>(() => {
    const saved = localStorage.getItem('chc_hijri_offset');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [showHijriAdjust, setShowHijriAdjust] = useState(false);

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSetOffset = (offset: number) => {
    setHijriOffset(offset);
    localStorage.setItem('chc_hijri_offset', offset.toString());
  };

  const bangla = getBanglaDate(currentTime);
  const hijri = getHijriDate(currentTime, hijriOffset);

  // Live time formatting (Bengali numerals)
  const hours = currentTime.getHours();
  const minutes = currentTime.getMinutes();
  const seconds = currentTime.getSeconds();
  const ampm = hours >= 12 ? 'অপরাহ্ন' : 'পূর্বাহ্ন';
  const hours12 = hours % 12 || 12;
  const timeFormattedBn = `${toBnDigits(hours12.toString().padStart(2, '0'))}:${toBnDigits(
    minutes.toString().padStart(2, '0')
  )}:${toBnDigits(seconds.toString().padStart(2, '0'))} ${ampm}`;

  const englishDateBn = new Intl.DateTimeFormat('bn-BD', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(currentTime);

  const weekdayBn = BN_DAYS[currentTime.getDay()];

  if (variant === 'compact') {
    return (
      <div className={`flex items-center gap-3 text-xs ${className}`}>
        <div className="flex items-center gap-1.5 font-bold text-slate-700 bg-slate-100/90 px-2.5 py-1 rounded-lg border border-slate-200">
          <Clock className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
          <span className="font-mono">{timeFormattedBn}</span>
        </div>

        <div className="hidden lg:flex items-center gap-2 text-slate-600 text-[11px]">
          <span className="font-medium">{englishDateBn}</span>
          <span className="text-slate-300">•</span>
          <span className="text-emerald-700 font-semibold">{hijri.fullDateBn}</span>
        </div>
      </div>
    );
  }

  // Dashboard Rich Mode
  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 sm:p-5 relative overflow-hidden transition-all ${className}`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Real-time Clock & Live Pulsing Indicator */}
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white flex items-center justify-center shadow-md shadow-emerald-700/20 shrink-0">
            <Clock className="w-6 h-6 animate-pulse" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                লাইভ সময় ও ডিজিটাল ঘড়ি
              </span>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping mr-1"></span>
                সক্রিয়
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight font-mono">
              {timeFormattedBn}
            </div>
            <div className="text-xs text-slate-500 font-medium">
              আজ {weekdayBn}, {currentTime.toLocaleDateString('en-GB')}
            </div>
          </div>
        </div>

        {/* Triple Calendar Box: English, Bangla, Hijri */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1 max-w-2xl">
          {/* 1. English Date Card */}
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Calendar className="w-3 h-3 text-slate-500" />
              <span>ইংরেজি ক্যালেন্ডার</span>
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-900 mt-1">
              {englishDateBn}
            </div>
            <div className="text-[10px] text-slate-500 font-medium">{weekdayBn}</div>
          </div>

          {/* 2. Bangla Date (বঙ্গাব্দ) Card */}
          <div className="p-2.5 rounded-xl bg-emerald-50/50 border border-emerald-200/60 flex flex-col justify-between">
            <div className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1">
              <Sun className="w-3 h-3 text-amber-500" />
              <span>বাংলা বঙ্গাব্দ ({bangla.seasonName})</span>
            </div>
            <div className="text-xs sm:text-sm font-bold text-emerald-950 mt-1">
              {bangla.dayBn} {bangla.monthName}, {bangla.yearBn}
            </div>
            <div className="text-[10px] text-emerald-700 font-medium">
              {bangla.seasonName}
            </div>
          </div>

          {/* 3. Islamic Hijri Date Card */}
          <div
            className={`p-2.5 rounded-xl border flex flex-col justify-between relative ${
              hijri.isSunnahHijamaDay
                ? 'bg-amber-50 border-amber-300 ring-2 ring-amber-400/30'
                : 'bg-teal-50/60 border-teal-200/70'
            }`}
          >
            <div className="text-[10px] font-bold text-teal-900 uppercase tracking-wider flex items-center justify-between">
              <div className="flex items-center gap-1">
                <Moon className="w-3 h-3 text-teal-700" />
                <span>আরবি হিজরি সন</span>
              </div>
              <button
                onClick={() => setShowHijriAdjust(!showHijriAdjust)}
                title="হিজরি তারিখ সমন্বয় (+/- ১ দিন)"
                className="text-[10px] text-teal-700 hover:text-teal-900 cursor-pointer font-bold"
              >
                সমন্বয় ⚙
              </button>
            </div>

            <div className="text-xs sm:text-sm font-bold text-teal-950 mt-1">
              {hijri.fullDateBn}
            </div>

            <div className="text-[10px] font-arabic font-bold text-emerald-800">
              {hijri.fullDateAr}
            </div>

            {/* Sunnah Highlight Pill */}
            {hijri.isSunnahHijamaDay && (
              <span className="absolute -top-2 -right-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-xs">
                ★ সুন্নাহ ডে
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Hijri Adjustment Slider / Menu Popup */}
      {showHijriAdjust && (
        <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="text-slate-600 font-medium">
            চাঁদ দেখার ওপর ভিত্তি করে হিজরি তারিখ সমন্বয় করুন:
          </div>
          <div className="flex items-center gap-1.5">
            {[-2, -1, 0, 1, 2].map((offset) => (
              <button
                key={offset}
                onClick={() => handleSetOffset(offset)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  hijriOffset === offset
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {offset > 0 ? `+${offset}` : offset} দিন
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sunnah Hijama Special Alert Banner */}
      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          {hijri.isSunnahHijamaDay ? (
            <span className="inline-flex items-center gap-1 text-amber-900 font-bold bg-amber-100/90 px-2.5 py-0.5 rounded-full border border-amber-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>আজ {hijri.sunnahDayLabel}</span>
            </span>
          ) : (
            <span className="text-slate-600 flex items-center gap-1.5">
              <Moon className="w-3.5 h-3.5 text-teal-600" />
              <span>
                পরবর্তী সুন্নাহ হিজামা দিবস:{' '}
                <strong className="text-teal-800 font-bold">
                  {toBnDigits(hijri.nextSunnahHijriDay)}ই {hijri.monthNameBn}
                </strong>{' '}
                (আর মাত্র{' '}
                <strong className="text-emerald-700">
                  {toBnDigits(hijri.daysUntilNextSunnah)} দিন
                </strong>{' '}
                বাকি)
              </span>
            </span>
          )}
        </div>

        <div className="text-[11px] text-slate-500 italic">
          "হিজামার সর্বোত্তম দিন হলো হিজরি মাসের ১৭, ১৯ ও ২১ তারিখ।" — (তিরমিযী: ২০৫৩)
        </div>
      </div>
    </div>
  );
};
