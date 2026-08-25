import React, { useState } from 'react';
import {
  MapPin,
  Search,
  CheckCircle2,
  Sparkles,
  Info,
  Layers,
  Filter,
  BookOpen,
  ArrowRight
} from 'lucide-react';
import { BodyView, HijamaPoint } from '../../types';
import { BodyMap } from '../bodymap/BodyMap';

interface PointsLibraryProps {
  points: HijamaPoint[];
  onNavigateToSunnah?: () => void;
}

export const PointsLibrary: React.FC<PointsLibraryProps> = ({ points, onNavigateToSunnah }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [onlySunnah, setOnlySunnah] = useState(false);
  const [selectedPointId, setSelectedPointId] = useState<string>('pt-1');

  const q = searchQuery.trim().toLowerCase();

  const filteredPoints = points.filter((p) => {
    const matchSearch =
      !q ||
      p.nameBn.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      p.number.toString().includes(q) ||
      (p.nameAr && p.nameAr.includes(q)) ||
      (p.primaryIndicationsBn && p.primaryIndicationsBn.some((ind) => ind.toLowerCase().includes(q))) ||
      p.bodyRegion.toLowerCase().includes(q);

    const matchRegion = selectedRegion === 'all' || p.bodyRegion === selectedRegion;
    const matchSunnah = !onlySunnah || p.isSunnah;

    return matchSearch && matchRegion && matchSunnah;
  });

  const regions = [
    { id: 'all', label: 'সকল অঞ্চল' },
    { id: 'head', label: 'মাথা ও মুখমণ্ডল' },
    { id: 'neck', label: 'ঘাড় ও সার্ভাইকাল' },
    { id: 'upper_back', label: 'পিঠ ও স্ক্যাপুলা' },
    { id: 'lower_back', label: 'কোমর ও লাম্বার' },
    { id: 'chest', label: 'বুক ও কলারবোন' },
    { id: 'abdomen', label: 'পেট ও তলপেট' },
    { id: 'arm', label: 'হাত, কনুই ও কব্জি' },
    { id: 'leg', label: 'পা, হাঁটু ও উরু' },
    { id: 'foot', label: 'পায়ের পাতা ও গোড়ালি' },
    { id: 'gluteal', label: 'নিতম্ব ও সায়াটিকা' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Top Header */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-emerald-600" />
            হিজামা এনাটমিক্যাল পয়েন্ট লাইব্রেরি ({points.length}টি পয়েন্ট)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            বুক, হাত, পা, পিঠ, মাথা ও সুন্নাহ পয়েন্টের অবস্থান, আরবি নাম ও কার্যকারী রোগের তালিকা।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onNavigateToSunnah && (
            <button
              onClick={onNavigateToSunnah}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-teal-800 hover:bg-teal-900 text-white shadow-xs transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>সুন্নাহ পয়েন্ট ও হাদিস ফোল্ডার</span>
            </button>
          )}

          <button
            onClick={() => setOnlySunnah(!onlySunnah)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              onlySunnah
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>শুধুমাত্র সুন্নাহ ({points.filter((p) => p.isSunnah).length})</span>
          </button>
        </div>
      </div>

      {/* Interactive Body Map Visualizer */}
      <BodyMap
        points={points}
        selectedPointIds={selectedPointId ? [selectedPointId] : []}
        onTogglePoint={(id) => setSelectedPointId(id)}
      />

      {/* Filters Bar */}
      <div className="space-y-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            অঞ্চল অনুযায়ী ফিল্টার করুন:
          </div>

          <div className="w-full sm:w-72 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="পয়েন্ট নম্বর, রোগ বা নাম খুঁজুন..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {regions.map((r) => (
            <button
              key={r.id}
              onClick={() => setSelectedRegion(r.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                selectedRegion === r.id
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Points Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredPoints.map((pt) => {
          const isSelected = selectedPointId === pt.id;
          return (
            <div
              key={pt.id}
              onClick={() => setSelectedPointId(pt.id)}
              className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer bg-white flex flex-col justify-between space-y-3 ${
                isSelected
                  ? 'border-emerald-600 ring-2 ring-emerald-500/20 shadow-md bg-emerald-50/10'
                  : 'border-slate-200/90 hover:border-emerald-300 hover:shadow-xs'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-emerald-700 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                      #{pt.number}
                    </span>
                    <span className="text-xs font-mono font-semibold text-slate-500">
                      {pt.code}
                    </span>
                  </div>

                  {pt.isSunnah ? (
                    <span className="text-[11px] bg-teal-600 text-white font-bold px-2.5 py-0.5 rounded-full shadow-2xs">
                      ★ সুন্নাহ পয়েন্ট
                    </span>
                  ) : (
                    <span className="text-[10px] bg-slate-100 text-slate-600 font-medium px-2 py-0.5 rounded-md border border-slate-200">
                      থেরাপিউটিক
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-bold text-slate-900 text-base">{pt.nameBn}</h3>
                  {pt.nameAr && (
                    <div className="text-xs font-arabic text-emerald-800 font-semibold mt-0.5">
                      {pt.nameAr}
                    </div>
                  )}
                </div>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {pt.descriptionBn}
                </p>

                {/* Primary Indications */}
                {pt.primaryIndicationsBn && pt.primaryIndicationsBn.length > 0 && (
                  <div className="pt-1">
                    <div className="text-[11px] font-bold text-slate-700 mb-1">কার্যকরী রোগসমূহ:</div>
                    <div className="flex flex-wrap gap-1">
                      {pt.primaryIndicationsBn.slice(0, 3).map((ind, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[11px] border border-emerald-200/50"
                        >
                          {ind}
                        </span>
                      ))}
                      {pt.primaryIndicationsBn.length > 3 && (
                        <span className="px-1.5 py-0.5 text-[10px] text-slate-400">
                          +{pt.primaryIndicationsBn.length - 3}টি
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span className="capitalize">অঞ্চল: {pt.bodyRegion}</span>
                <span className="font-medium text-emerald-700">ভিউ: {pt.view}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
