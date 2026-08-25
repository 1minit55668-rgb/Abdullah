import React, { useState } from 'react';
import {
  BookOpen,
  Sparkles,
  Search,
  CheckCircle2,
  Calendar,
  Heart,
  ShieldCheck,
  MapPin,
  Info,
  ChevronRight,
  Bookmark,
  Share2,
  ExternalLink,
  Award
} from 'lucide-react';
import { HijamaPoint, HadithItem } from '../../types';

interface SunnahPointsViewProps {
  points: HijamaPoint[];
  onSelectPoint?: (point: HijamaPoint) => void;
  onNavigateToBodyMap?: () => void;
}

export const SunnahPointsView: React.FC<SunnahPointsViewProps> = ({
  points,
  onSelectPoint,
  onNavigateToBodyMap,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'points' | 'hadith' | 'dates'>('points');

  // Filter only Sunnah points
  const sunnahPoints = points.filter((p) => p.isSunnah);

  const q = searchQuery.toLowerCase().trim();

  const filteredSunnahPoints = sunnahPoints.filter((p) => {
    const matchSearch =
      !q ||
      p.nameBn.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      p.number.toString().includes(q) ||
      (p.nameAr && p.nameAr.includes(q)) ||
      (p.hadithReferenceBn && p.hadithReferenceBn.toLowerCase().includes(q)) ||
      p.primaryIndicationsBn.some((ind) => ind.toLowerCase().includes(q));

    const matchCategory =
      selectedCategory === 'all' ||
      (selectedCategory === 'head' && (p.bodyRegion === 'head' || p.bodyRegion === 'neck')) ||
      (selectedCategory === 'back' && (p.bodyRegion === 'upper_back' || p.bodyRegion === 'lower_back')) ||
      (selectedCategory === 'limbs' && (p.bodyRegion === 'arm' || p.bodyRegion === 'leg' || p.bodyRegion === 'foot'));

    return matchSearch && matchCategory;
  });

  // Authentic Hadith Collections for Hijama
  const authenticHadiths: {
    id: string;
    titleBn: string;
    arabicText: string;
    bengaliTranslation: string;
    source: string;
    narrator: string;
    relatedPointNumbers: number[];
    healthBenefitBn: string;
    historicalContextBn?: string;
  }[] = [
    {
      id: 'h-1',
      titleBn: 'হিজামার সাধারণ শ্রেষ্ঠত্ব ও আরোগ্য',
      arabicText: 'إِنَّ أَمْثَلَ مَا تَدَاوَيْتُمْ بِهِ الْحِجَامَةُ وَالْقُسْطُ الْبَحْرِيُّ',
      bengaliTranslation: 'রাসূলুল্লাহ সাল্লাল্লাহু আলাইহি ওয়াসাল্লাম বলেছেন: "তোমরা যেসব পদ্ধতিতে চিকিৎসা গ্রহণ করো, তার মধ্যে হিজামা (রক্তমোক্ষণ) এবং কুস্তুল বাহরি (এক প্রকার সামুদ্রিক ভেষজ কাষ্ঠ) সর্বোত্তম।"',
      source: 'সহিহ বুখারি (হাদিস নং ৫৬৯৬), সহিহ মুসলিম (হাদিস নং ১৫৭৭)',
      narrator: 'হযরত আনাস ইবনে মালিক (রা.)',
      relatedPointNumbers: [1, 55],
      healthBenefitBn: 'সার্বিক রক্ত বিশোধন, রোগ প্রতিরোধ ক্ষমতা বৃদ্ধি ও টক্সিন নির্গমন।',
    },
    {
      id: 'h-2',
      titleBn: 'মি’রাজের রাতে ফেরেশতাদের বিশেষ নসিহত',
      arabicText: 'مَا مَرَرْتُ لَيْلَةَ أُسْرِيَ بِي بِمَلإٍ مِنَ الْمَلاَئِكَةِ إِلاَّ قَالُوا يَا مُحَمَّدُ مُرْ أُمَّتَكَ بِالْحِجَامَةِ',
      bengaliTranslation: 'রাসূলুল্লাহ সাল্লাল্লাহু আলাইহি ওয়াসাল্লাম বলেন: "মি’রাজের রাতে আমি ফেরেশতাদের যে দলের পাশ দিয়েই অতিক্রম করেছি, তারা প্রত্যেকেই আমাকে বলেছে: হে মুহাম্মদ! আপনার উম্মতকে হিজামার নির্দেশ দিন।"',
      source: 'সুনান আত-তিরমিযী (হাদিস নং ২০৫২), সুনান ইবনে মাজাহ (হাদিস নং ৩৪৭৭)',
      narrator: 'হযরত আব্দুল্লাহ ইবনে আব্বাস (রা.) ও হযরত আব্দুল্লাহ ইবনে মাসউদ (রা.)',
      relatedPointNumbers: [1, 55, 43, 44, 32],
      healthBenefitBn: 'উম্মতের জন্য বরকত ও রোগ নিরাময়ের স্থায়ী ঐশী নির্দেশনা।',
    },
    {
      id: 'h-3',
      titleBn: 'আল-কাহিল ও আল-আখদাঈন (ঘাড়ের দুই রগ ও পিঠের শীর্ষবিন্দু)',
      arabicText: 'كَانَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ يَحْتَجِمُ فِي الأَخْدَعَيْنِ وَالْكَاهِلِ',
      bengaliTranslation: 'হযরত আনাস (রা.) থেকে বর্ণিত, রাসূলুল্লাহ সাল্লাল্লাহু আলাইহি ওয়াসাল্লাম তাঁর ঘাড়ের দুই পাশের রগে (আল-আখদাঈন - পয়েন্ট ৪৩ ও ৪৪) এবং উভয় কাঁধের মাঝামাঝি মেরুদণ্ডের সংযোগস্থলে (আল-কাহিল - পয়েন্ট ১ ও ৫৫) হিজামা করাতেন।',
      source: 'সুনান আবু দাউদ (হাদিস নং ৩৮৬০), জামে আত-তিরমিযী (হাদিস নং ২০৫১), সহিহ ইবনে মাজাহ',
      narrator: 'হযরত আনাস ইবনে মালিক (রা.)',
      relatedPointNumbers: [1, 55, 43, 44],
      healthBenefitBn: 'মাইগ্রেন, সাইনাস, চোখের দৃষ্টিশক্তির দুর্বলতা, ঘাড় ও কাঁধের আড়ষ্টতা, উচ্চ রক্তচাপ ও মানসিক অবসাদ দূরীকরণে অব্যর্থ।',
      historicalContextBn: 'রাসূলুল্লাহ ﷺ নিয়মিত এই পয়েন্টগুলোতে হিজামা করাতেন।',
    },
    {
      id: 'h-4',
      titleBn: 'ইয়াফূখ / উম্মু মুগীছ (মাথার তালুর উপরিভাগে হিজামা)',
      arabicText: 'احْتَجَمَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ فِي رَأْسِهِ وَهُوَ مُحْرِمٌ مِنْ شَقِيقَةٍ كَانَتْ بِهِ بِمَاءٍ يُقَالُ لَهُ لَحْيُ جَمَلٍ',
      bengaliTranslation: 'হযরত ইবনে আব্বাস (রা.) থেকে বর্ণিত: "রাসূলুল্লাহ সাল্লাল্লাহু আলাইহি ওয়াসাল্লাম ইহরাম অবস্থায় ‘লাহই জামাল’ নামক কূপে অবস্থানকালে তীব্র আধকপালি/মাইগ্রেন মাথাব্যথার কারণে তাঁর মাথার উপরিভাগে (ইয়াফূখ/উম্মু মুগীছ - পয়েন্ট ৩২) হিজামা করিয়েছিলেন।"',
      source: 'সহিহ বুখারি (হাদিস নং ৫৭০১, ৫৬৯৮), সহিহ মুসলিম (হাদিস নং ১২০৩)',
      narrator: 'হযরত আব্দুল্লাহ ইবনে আব্বাস (রা.)',
      relatedPointNumbers: [32],
      healthBenefitBn: 'তীব্র মাইগ্রেন, অনিদ্রা, স্মৃতিশক্তি হ্রাস, ব্রেন ফগ, উচ্চ রক্তচাপ ও বিষণ্ণতা নিরাময়ে মহৌষধ। এটিকে ‘উম্মু মুগীছ’ বা সর্বরোগের আশ্রয়স্থল বলা হয়।',
      historicalContextBn: 'ইহরামের কারণে মাথা কামানো নিষিদ্ধ থাকা সত্ত্বেও চিকিৎসার প্রয়োজনে রাসূলুল্লাহ ﷺ মাথার তালুতে হিজামা করেছিলেন।',
    },
    {
      id: 'h-5',
      titleBn: 'খায়বারে বিষক্রিয়া দূরীকরণে হিজামা',
      arabicText: 'احْتَجَمَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ عَلَى الْكَاهِلِ مِنْ أَجْلِ الشَّاةِ الَّتِي سُمَّتْ لَهُ',
      bengaliTranslation: 'খায়বারের যুদ্ধে জনৈক ইহুদি নারী কর্তৃক ভুনা করা ছাগলের মাংসে বিষ মেশানো হলে, বিষাক্ত প্রভাব শরীর থেকে অপসারণের জন্য রাসূলুল্লাহ সাল্লাল্লাহু আলাইহি ওয়াসাল্লাম কাঁধের মধ্যভাগে (আল-কাহিল) হিজামা করিয়েছিলেন।',
      source: 'সুনান আবু দাউদ (হাদিস নং ৪৫০৮), মুসনাদে আহমদ (হাদিস নং ২৮০৪)',
      narrator: 'হযরত আবু হুরায়রা (রা.) ও হযরত জাবির (রা.)',
      relatedPointNumbers: [1, 55],
      healthBenefitBn: 'শরীরের বিষাক্ত টক্সিন, কেমিক্যাল, ভারী ধাতু ও দূষিত রক্ত ডিটক্সিফিকেশন।',
    },
    {
      id: 'h-6',
      titleBn: 'পায়ের পাতার উপরিভাগে হিজামা (Dorsum of Foot)',
      arabicText: 'أَنَّ رَسُولَ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ احْتَجَمَ عَلَى ظَهْرِ الْقَدَمِ مِنْ وَجَعٍ كَانَ بِهِ وَهُوَ مُحْرِمٌ',
      bengaliTranslation: 'হযরত আনাস (রা.) বর্ণনা করেন: "রাসূলুল্লাহ সাল্লাল্লাহু আলাইহি ওয়াসাল্লাম ইহরাম অবস্থায় পায়ে ব্যথাজনিত কারণে পায়ের পাতার উপরিভাগে (পয়েন্ট ১২৯ ও ১৩০) হিজামা করিয়েছিলেন।"',
      source: 'সুনান আবু দাউদ (হাদিস নং ১৮৩৬), সুনান আন-নাসায়ী (হাদিস নং ২৮৪৯)',
      narrator: 'হযরত আনাস ইবনে মালিক (রা.)',
      relatedPointNumbers: [129, 130],
      healthBenefitBn: 'পায়ের পাতা ও গোড়ালি ব্যথা, গেঁটেবাত (Uric Acid / Gout), পায়ের তলার জ্বালাপোড়া ও অবশ ভাব নিরাময়।',
    },
    {
      id: 'h-7',
      titleBn: 'কোমর, নিতম্ব ও সায়াটিকা ব্যথায় হিজামা',
      arabicText: 'احْتَجَمَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ عَلَى وَرِكِهِ مِنْ وَثْءٍ كَانَ بِهِ',
      bengaliTranslation: 'হযরত জাবির (রা.) হতে বর্ণিত: "রাসূলুল্লাহ সাল্লাল্লাহু আলাইহি ওয়াসাল্লাম তাঁর নিতম্ব ও কোমরের জয়েন্টে আঘাতজনিত মোচড় বা ব্যথার কারণে সেখানে হিজামা করিয়েছিলেন।"',
      source: 'সুনান আবু দাউদ (হাদিস নং ৩৮৬৩), সুনান আন-নাসায়ী',
      narrator: 'হযরত জাবির ইবনে আব্দুল্লাহ (রা.)',
      relatedPointNumbers: [11, 114, 115],
      healthBenefitBn: 'সায়াটিকা নার্ভ পেইন, কোমর আড়ষ্টতা, লাম্বার ডিস্কের চাপ ও নিতম্বের জয়েন্ট ব্যথা দূরীকরণ।',
    },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-200">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-teal-900 via-emerald-800 to-teal-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-wider backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" />
              <span>সুন্নাহ হিজামা রিপোজিটরি ও হাদিস কোষ</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black font-bengali tracking-tight">
              সুন্নাহ পয়েন্টসমূহ ও রাসুলুল্লাহ ﷺ এর বিশুদ্ধ হাদিস
            </h1>

            <p className="text-emerald-100/90 text-sm leading-relaxed">
              রাসুলুল্লাহ সাল্লাল্লাহু আলাইহি ওয়াসাল্লাম নিজে যে যে স্থানে হিজামা করিয়েছিলেন এবং সাহাবিদের যে যে পয়েন্টে হিজামা করার নির্দেশ দিয়েছেন, তার পূর্ণাঙ্গ হাদিস দলিল, আরবি পাঠ ও চিকিৎসা উপকারিতা।
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={onNavigateToBodyMap}
              className="px-4 py-2.5 rounded-xl bg-white text-emerald-950 hover:bg-emerald-50 font-bold text-xs sm:text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <MapPin className="w-4 h-4 text-emerald-700" />
              <span>বডি ম্যাপে পয়েন্ট দেখুন</span>
            </button>
          </div>
        </div>

        {/* Tab Switchers */}
        <div className="mt-8 flex items-center gap-2 border-t border-emerald-700/60 pt-4 overflow-x-auto">
          <button
            onClick={() => setActiveTab('points')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'points'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-emerald-200 hover:text-white hover:bg-white/10'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            <span>সুন্নাহ পয়েন্ট তালিকা ({sunnahPoints.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('hadith')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'hadith'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-emerald-200 hover:text-white hover:bg-white/10'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>বিশুদ্ধ হাদিস সংকলন ({authenticHadiths.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('dates')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'dates'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-emerald-200 hover:text-white hover:bg-white/10'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>সুন্নাহ তারিখ ও ফযিলত (১৭, ১৯, ২১)</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: SUNNAH POINTS LIST */}
      {activeTab === 'points' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {[
                { id: 'all', label: 'সকল সুন্নাহ পয়েন্ট' },
                { id: 'head', label: 'মাথা ও ঘাড়' },
                { id: 'back', label: 'পিঠ ও কাঁধ' },
                { id: 'limbs', label: 'পা ও অন্যান্য' },
              ].map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCategory(c.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    selectedCategory === c.id
                      ? 'bg-teal-800 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="w-full sm:w-72 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="সুন্নাহ পয়েন্ট বা হাদিস খুঁজুন..."
                className="w-full pl-9 pr-3.5 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          {/* Points Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSunnahPoints.map((pt) => (
              <div
                key={pt.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 hover:border-teal-400 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-9 h-9 rounded-xl bg-teal-700 text-white font-black text-sm flex items-center justify-center shadow-xs">
                        #{pt.number}
                      </span>
                      <div>
                        <h3 className="font-bold text-slate-900 text-base leading-tight">
                          {pt.nameBn}
                        </h3>
                        {pt.nameAr && (
                          <div className="text-sm font-arabic font-bold text-emerald-800 mt-0.5">
                            {pt.nameAr}
                          </div>
                        )}
                      </div>
                    </div>

                    <span className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 font-bold text-[11px] border border-teal-200/70 shrink-0">
                      ★ সুন্নাহ পয়েন্ট
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/70 p-3 rounded-xl border border-slate-100">
                    <strong className="text-slate-800 block mb-0.5">অবস্থান:</strong> {pt.descriptionBn}
                  </p>

                  {/* Primary Indications */}
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-slate-700">
                      রোগ নিরাময়ে উপকারিতা:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {pt.primaryIndicationsBn.map((ind, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-900 text-xs font-medium border border-emerald-200/60"
                        >
                          ✓ {ind}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Hadith Citation Card */}
                  {pt.hadithReferenceBn && (
                    <div className="p-3.5 rounded-xl bg-teal-50/60 border border-teal-200/80 text-teal-950 text-xs space-y-1.5">
                      <div className="flex items-center gap-1.5 font-bold text-teal-900">
                        <BookOpen className="w-3.5 h-3.5 text-teal-700" />
                        <span>হাদিস রেফারেন্স:</span>
                      </div>
                      <p className="text-teal-900 italic leading-relaxed bg-white/80 p-2.5 rounded-lg border border-teal-100">
                        "{pt.hadithReferenceBn}"
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-mono">কোড: {pt.code}</span>

                  <button
                    onClick={() => {
                      if (onSelectPoint) onSelectPoint(pt);
                      if (onNavigateToBodyMap) onNavigateToBodyMap();
                    }}
                    className="text-emerald-700 hover:text-emerald-900 font-bold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <span>বডি ম্যাপে দেখুন</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 2: AUTHENTIC HADITHS COMPENDIUM */}
      {activeTab === 'hadith' && (
        <div className="space-y-5">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-700" />
              বিশুদ্ধ হাদিসের আলোকে হিজামা ও সুন্নাহ পয়েন্টসমূহ
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              সিহাহ সিত্তাহ (বুখারি, মুসলিম, আবু দাউদ, তিরমিযী, নাসায়ী ও ইবনে মাজাহ) হতে সংকলিত হিজামার প্রামাণ্য হাদিস।
            </p>
          </div>

          <div className="space-y-4">
            {authenticHadiths.map((h, idx) => (
              <div
                key={h.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 hover:border-emerald-300 transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-black text-xs flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <h3 className="text-base font-bold text-slate-900">
                      {h.titleBn}
                    </h3>
                  </div>

                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                    সহিহ হাদিস
                  </span>
                </div>

                {/* Arabic Text */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-right">
                  <p className="font-arabic text-lg sm:text-xl text-slate-900 leading-loose">
                    {h.arabicText}
                  </p>
                </div>

                {/* Bengali Translation */}
                <div className="space-y-1 bg-emerald-50/40 p-4 rounded-xl border border-emerald-200/60">
                  <div className="text-xs font-bold text-emerald-950">অনুবাদ ও মর্মবাণী:</div>
                  <p className="text-sm text-slate-800 leading-relaxed font-bengali">
                    {h.bengaliTranslation}
                  </p>
                </div>

                {/* Source and Narrator */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <strong className="text-slate-700">হাদিস গ্রন্থ ও সনদ:</strong>{' '}
                    <span className="text-emerald-800 font-semibold">{h.source}</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <strong className="text-slate-700">বর্ণনাকারী সাহাবি:</strong>{' '}
                    <span className="text-slate-800">{h.narrator}</span>
                  </div>
                </div>

                {/* Related points and benefit */}
                <div className="bg-teal-50/60 p-3.5 rounded-xl border border-teal-200/70 text-xs flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-teal-950">সংশ্লিষ্ট সুন্নাহ পয়েন্ট: </span>
                    {h.relatedPointNumbers.map((num) => (
                      <span
                        key={num}
                        className="inline-block px-2 py-0.5 ml-1 rounded-md bg-teal-700 text-white font-bold text-[11px]"
                      >
                        পয়েন্ট #{num}
                      </span>
                    ))}
                  </div>
                  <span className="text-teal-900 font-medium">{h.healthBenefitBn}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 3: SUNNAH DATES & MOON PHASES */}
      {activeTab === 'dates' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  হিজামার সুন্নাহ তারিখসমূহ: চান্দ্রমাসের ১৭, ১৯ ও ২১
                </h2>
                <p className="text-xs text-slate-500">
                  হাদিসে বর্ণিত উত্তম দিন ও রক্তচাপ-জোয়ারভাটার বৈজ্ঞানিক সম্পর্ক।
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-950 text-xs leading-relaxed space-y-2">
              <p className="font-semibold text-amber-900">
                রাসূলুল্লাহ সাল্লাল্লাহু আলাইহি ওয়াসাল্লাম বলেছেন:
              </p>
              <p className="italic bg-white p-3 rounded-lg border border-amber-200/60">
                "যে ব্যক্তি চান্দ্রমাসের ১৭, ১৯ ও ২১ তারিখে হিজামা গ্রহণ করবে, তা তার সকল রোগের শেফা (আরোগ্য) হবে।"
                <br />
                <span className="font-semibold text-[11px] text-amber-800">— সুনান আবু দাউদ (হাদিস নং ৩৮৬১), সহিহ তিরমিযী</span>
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-2">
                <span className="w-10 h-10 rounded-full bg-emerald-600 text-white font-bold text-base mx-auto flex items-center justify-center">
                  ১৭
                </span>
                <h4 className="font-bold text-slate-900 text-sm">১৭ই চান্দ্রমাস</h4>
                <p className="text-xs text-slate-500">
                  পূর্ণিমার পর রক্তের চাপ কমে বিষাক্ত পদার্থ তলদেশে জমা হতে শুরু করে।
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-2">
                <span className="w-10 h-10 rounded-full bg-emerald-600 text-white font-bold text-base mx-auto flex items-center justify-center">
                  ১৯
                </span>
                <h4 className="font-bold text-slate-900 text-sm">১৯ই চান্দ্রমাস</h4>
                <p className="text-xs text-slate-500">
                  রক্তমোক্ষণের জন্য অত্যন্ত বরকতময় ও ভারসাম্যপূর্ণ সময়।
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-2">
                <span className="w-10 h-10 rounded-full bg-emerald-600 text-white font-bold text-base mx-auto flex items-center justify-center">
                  ২১
                </span>
                <h4 className="font-bold text-slate-900 text-sm">২১শে চান্দ্রমাস</h4>
                <p className="text-xs text-slate-500">
                  সুন্নাহ তারিখের শেষ পর্যায়, তীব্র প্রদাহ ও দীর্ঘস্থায়ী ব্যথায় উপযোগী।
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs leading-relaxed">
              <strong>জরুরি চিকিৎসার ক্ষেত্রে নিয়ম:</strong> রোগ বা তীব্র ব্যথার ক্ষেত্রে সুন্নাহ তারিখের জন্য অপেক্ষা করার বাধ্যবাধকতা নেই; যেকোনো দিনই প্রয়োজনানুসারে হিজামা গ্রহণ করা জায়েয ও প্রমাণিত।
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
