import React, { useState } from 'react';
import {
  MapPin,
  Eye,
  Info,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Layers,
  Search,
  Filter,
  BookOpen,
  X,
  Plus,
  Minus,
  Maximize2
} from 'lucide-react';
import { BodyView, HijamaPoint } from '../../types';

interface BodyMapProps {
  points: HijamaPoint[];
  selectedPointIds: string[];
  onTogglePoint?: (pointId: string) => void;
  readOnly?: boolean;
  highlightPointIds?: string[];
  warningPointIds?: string[];
}

export const BodyMap: React.FC<BodyMapProps> = ({
  points,
  selectedPointIds,
  onTogglePoint,
  readOnly = false,
  highlightPointIds = [],
  warningPointIds = [],
}) => {
  const [activeView, setActiveView] = useState<BodyView>('back');
  const [activePoint, setActivePoint] = useState<HijamaPoint | null>(null);
  const [filterRegion, setFilterRegion] = useState<string>('all');
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const visiblePoints = points.filter((p) => {
    const matchView = p.view === activeView;
    const matchRegion = filterRegion === 'all' || p.bodyRegion === filterRegion;
    return matchView && matchRegion;
  });

  const handlePointClick = (pt: HijamaPoint) => {
    setActivePoint(pt);
    setIsDetailModalOpen(true);
    if (!readOnly && onTogglePoint) {
      onTogglePoint(pt.id);
    }
  };

  const viewOptions: { id: BodyView; labelBn: string; count: number; desc: string }[] = [
    {
      id: 'back',
      labelBn: 'পিঠের দৃশ্য (Back)',
      count: points.filter((p) => p.view === 'back').length,
      desc: 'আল-কাহিল, আল-আখদাঈন ও মেরুদণ্ড',
    },
    {
      id: 'front',
      labelBn: 'সামনে ও বুক (Front/Chest)',
      count: points.filter((p) => p.view === 'front').length,
      desc: 'মাথার তালু (উম্মু মুগীছ), সাইনাস ও বুক',
    },
    {
      id: 'left',
      labelBn: 'বাম পাশ (Left Side)',
      count: points.filter((p) => p.view === 'left').length,
      desc: 'বাম রগ, কান ও প্লীহা এরিয়া',
    },
    {
      id: 'right',
      labelBn: 'ডান পাশ (Right Side)',
      count: points.filter((p) => p.view === 'right').length,
      desc: 'ডান রগ, কান ও লিভার এরিয়া',
    },
    {
      id: 'arms',
      labelBn: 'হাত ও বাহু (Arms/Wrists)',
      count: points.filter((p) => p.view === 'arms').length,
      desc: 'কাঁধ, কনুই, কব্জি ও হাতের পাতা',
    },
    {
      id: 'legs',
      labelBn: 'পা ও তলদেশ (Legs & Soles)',
      count: points.filter((p) => p.view === 'legs').length,
      desc: 'উরু, হাঁটু, গোড়ালি ও পায়ের তলদেশ/তালু',
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col">
      {/* Top Controller Bar */}
      <div className="p-3.5 sm:p-4 border-b border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-3">
        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1 bg-slate-200/80 p-1 rounded-xl overflow-x-auto max-w-full pb-1 sm:pb-1">
          {viewOptions.map((v) => (
            <button
              key={v.id}
              onClick={() => {
                setActiveView(v.id);
                // Set first point in view as active if none selected
                const first = points.find((p) => p.view === v.id);
                if (first) setActivePoint(first);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                activeView === v.id
                  ? 'bg-white text-emerald-800 shadow-sm font-bold border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <span>{v.labelBn}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                activeView === v.id ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-300 text-slate-700'
              }`}>
                {v.count}
              </span>
            </button>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 text-xs bg-white px-3 py-1.5 rounded-xl border border-slate-200/70">
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-emerald-600 ring-2 ring-emerald-200"></span>
            <span className="text-slate-700 font-medium text-[11px]">সুন্নাহ / নির্বাচিত</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-amber-500 ring-2 ring-amber-200"></span>
            <span className="text-slate-700 font-medium text-[11px]">থেরাপিউটিক</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-slate-300 ring-2 ring-slate-100"></span>
            <span className="text-slate-500 font-medium text-[11px]">অনির্বাচিত</span>
          </div>
        </div>
      </div>

      {/* Main Visualizer Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[500px]">
        {/* Left Side Anatomical Canvas */}
        <div className="lg:col-span-7 bg-radial from-slate-50 via-slate-100 to-slate-200 p-4 sm:p-6 flex flex-col items-center justify-center relative select-none overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-200">
          {/* Subtle Anatomical Silhouette SVG in Background */}
          <div className="relative w-[300px] sm:w-[360px] h-[460px] flex items-center justify-center bg-white/40 rounded-3xl p-4 shadow-inner border border-slate-200/50">
            {/* Silhouette SVG depending on activeView */}
            <svg
              viewBox="0 0 200 300"
              className="w-full h-full text-slate-300/90 fill-current filter drop-shadow-sm transition-all duration-300"
            >
              {activeView === 'back' && (
                <g>
                  {/* Back Head & Neck */}
                  <ellipse cx="100" cy="34" rx="21" ry="24" />
                  <path d="M90 56 L110 56 L114 72 L86 72 Z" />
                  {/* Trapezius & Shoulders */}
                  <path d="M86 72 L36 88 L30 152 L46 152 L56 102 L86 96 Z" />
                  <path d="M114 72 L164 88 L170 152 L154 152 L144 102 L114 96 Z" />
                  {/* Spine & Upper/Mid Back */}
                  <path d="M56 96 L144 96 L136 182 L64 182 Z" />
                  {/* Lower Back & Gluteal */}
                  <path d="M64 182 L136 182 L142 220 L58 220 Z" />
                  {/* Legs */}
                  <path d="M60 220 L94 220 L90 290 L63 290 Z" />
                  <path d="M106 220 L140 220 L137 290 L110 290 Z" />
                  {/* Subtle Spine Line */}
                  <line x1="100" y1="72" x2="100" y2="210" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="3,3" />
                </g>
              )}

              {activeView === 'front' && (
                <g>
                  {/* Front Head & Face */}
                  <ellipse cx="100" cy="34" rx="21" ry="24" />
                  {/* Neck */}
                  <path d="M91 56 L109 56 L115 74 L85 74 Z" />
                  {/* Shoulders & Chest / Ribcage */}
                  <path d="M85 74 L40 90 L34 152 L48 152 L58 102 L85 98 Z" />
                  <path d="M115 74 L160 90 L166 152 L152 152 L142 102 L115 98 Z" />
                  {/* Chest & Abdomen */}
                  <path d="M58 98 L142 98 L134 182 L66 182 Z" />
                  {/* Pelvis */}
                  <path d="M66 182 L134 182 L138 220 L62 220 Z" />
                  {/* Knees & Front Legs */}
                  <path d="M62 220 L94 220 L89 290 L61 290 Z" />
                  <path d="M106 220 L138 220 L139 290 L111 290 Z" />
                  {/* Feet */}
                  <ellipse cx="75" cy="292" rx="14" ry="6" />
                  <ellipse cx="125" cy="292" rx="14" ry="6" />
                </g>
              )}

              {(activeView === 'left' || activeView === 'right') && (
                <g>
                  {/* Side Profile Head */}
                  <ellipse cx="100" cy="34" rx="18" ry="24" />
                  {/* Nose/Ear protrusion */}
                  <path d="M100 24 Q125 34 100 48 Z" />
                  {/* Neck & Shoulder */}
                  <path d="M90 56 L110 56 L118 78 L82 78 Z" />
                  {/* Side Torso & Flank */}
                  <path d="M82 78 L118 78 L112 186 L78 186 Z" />
                  {/* Side Hip & Thigh */}
                  <path d="M78 186 L112 186 L110 286 L80 286 Z" />
                  {/* Foot profile */}
                  <path d="M80 286 L124 286 L124 294 L75 294 Z" />
                </g>
              )}

              {activeView === 'arms' && (
                <g>
                  {/* Upper Torso guide */}
                  <path d="M75 40 L125 40 L120 120 L80 120 Z" opacity="0.4" />
                  {/* Left Arm & Shoulder */}
                  <path d="M75 40 L40 60 L30 140 L45 140 L58 85 L75 70 Z" />
                  {/* Left Forearm & Hand */}
                  <path d="M30 140 L20 220 L35 225 L45 140 Z" />
                  <ellipse cx="28" cy="245" rx="10" ry="16" />
                  {/* Right Arm & Shoulder */}
                  <path d="M125 40 L160 60 L170 140 L155 140 L142 85 L125 70 Z" />
                  {/* Right Forearm & Hand */}
                  <path d="M170 140 L180 220 L165 225 L155 140 Z" />
                  <ellipse cx="172" cy="245" rx="10" ry="16" />
                </g>
              )}

              {activeView === 'legs' && (
                <g>
                  {/* Pelvis Outline */}
                  <path d="M60 20 L140 20 L136 60 L64 60 Z" opacity="0.4" />
                  {/* Thighs */}
                  <path d="M64 60 L96 60 L92 140 L60 140 Z" />
                  <path d="M104 60 L136 60 L140 140 L108 140 Z" />
                  {/* Knee Joints */}
                  <ellipse cx="76" cy="150" rx="15" ry="10" />
                  <ellipse cx="124" cy="150" rx="15" ry="10" />
                  {/* Calves & Achilles */}
                  <path d="M62 160 L90 160 L85 245 L62 245 Z" />
                  <path d="M110 160 L138 160 L138 245 L115 245 Z" />
                  {/* Soles & Feet (Plantar / Foot Base) */}
                  <ellipse cx="74" cy="275" rx="16" ry="18" fill="#94a3b8" />
                  <ellipse cx="126" cy="275" rx="16" ry="18" fill="#94a3b8" />
                </g>
              )}
            </svg>

            {/* Render Point Nodes on coordinates */}
            {visiblePoints.map((pt) => {
              const isSelected = selectedPointIds.includes(pt.id);
              const isHighlighted = highlightPointIds.includes(pt.id);
              const isWarning = warningPointIds.includes(pt.id);
              const isActive = activePoint?.id === pt.id;

              let nodeBg = 'bg-slate-600 text-white';
              let ringColor = 'ring-2 ring-white shadow-sm';

              if (isSelected || isHighlighted) {
                nodeBg = 'bg-emerald-600 text-white font-bold animate-pulse-subtle';
                ringColor = 'ring-4 ring-emerald-300 shadow-lg shadow-emerald-700/40 scale-110';
              } else if (pt.isSunnah) {
                nodeBg = 'bg-teal-700 text-white font-bold';
                ringColor = 'ring-2 ring-teal-200 shadow-md';
              } else if (isWarning || pt.status === 'avoid') {
                nodeBg = 'bg-rose-600 text-white font-bold';
                ringColor = 'ring-4 ring-rose-300';
              } else if (pt.status === 'review') {
                nodeBg = 'bg-amber-500 text-white font-bold';
                ringColor = 'ring-4 ring-amber-200';
              }

              return (
                <button
                  key={pt.id}
                  onClick={() => handlePointClick(pt)}
                  onMouseEnter={() => setActivePoint(pt)}
                  style={{
                    left: `${pt.x}%`,
                    top: `${pt.y}%`,
                  }}
                  title={`পয়েন্ট #${pt.number}: ${pt.nameBn}`}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[11px] sm:text-xs font-bold transition-all duration-200 transform hover:scale-130 active:scale-95 cursor-pointer ${nodeBg} ${ringColor} ${
                    isActive ? 'scale-125 ring-4 ring-blue-500 z-20' : ''
                  }`}
                >
                  <span>{pt.number}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between w-full max-w-sm px-2 text-xs text-slate-600">
            <div className="flex items-center gap-1 bg-white/80 px-2.5 py-1 rounded-lg border border-slate-200/80 shadow-2xs backdrop-blur-xs">
              <Eye className="w-3.5 h-3.5 text-emerald-600" />
              <span>ভিউ: <strong>{viewOptions.find(v => v.id === activeView)?.labelBn}</strong></span>
            </div>
            <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200/60">
              {visiblePoints.length}টি এনাটমিক্যাল পয়েন্ট
            </span>
          </div>
        </div>

        {/* Right Side Point Details Inspector */}
        <div className="lg:col-span-5 p-4 sm:p-5 flex flex-col justify-between bg-white overflow-y-auto max-h-[580px]">
          {activePoint ? (
            <div className="space-y-4">
              {/* Header Box */}
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-xs font-bold shadow-2xs">
                        পয়েন্ট #{activePoint.number}
                      </span>
                      {activePoint.isSunnah ? (
                        <span className="px-2 py-0.8 rounded-lg bg-teal-600 text-white text-[11px] font-bold flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> সুন্নাহ পয়েন্ট
                        </span>
                      ) : (
                        <span className="px-2 py-0.8 rounded-lg bg-slate-200 text-slate-700 text-[11px] font-semibold">
                          থেরাপিউটিক পয়েন্ট
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-slate-900 mt-1.5 leading-snug">
                      {activePoint.nameBn}
                    </h3>
                  </div>

                  {!readOnly && onTogglePoint && (
                    <button
                      onClick={() => onTogglePoint(activePoint.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all shrink-0 flex items-center gap-1.5 shadow-2xs ${
                        selectedPointIds.includes(activePoint.id)
                          ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-700/20'
                      }`}
                    >
                      {selectedPointIds.includes(activePoint.id) ? (
                        <>
                          <Minus className="w-3.5 h-3.5" /> বাদ দিন
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" /> নির্বাচন করুন
                        </>
                      )}
                    </button>
                  )}
                </div>

                {activePoint.nameAr && (
                  <div className="text-sm font-arabic font-bold text-emerald-800 bg-emerald-50/60 px-2.5 py-1 rounded-lg border border-emerald-200/50 inline-block">
                    {activePoint.nameAr}
                  </div>
                )}
                {activePoint.nameEn && (
                  <div className="text-xs text-slate-500 font-mono">
                    {activePoint.nameEn} • {activePoint.code}
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="text-xs text-slate-700 leading-relaxed bg-white p-3 rounded-xl border border-slate-200">
                <span className="font-semibold text-slate-900 block mb-0.5">এনাটমিক্যাল অবস্থান:</span>
                {activePoint.descriptionBn}
              </div>

              {/* Primary Indications / Diseases Treated (রোগ ও কার্যকারিতা) */}
              {activePoint.primaryIndicationsBn && activePoint.primaryIndicationsBn.length > 0 && (
                <div className="space-y-1.5 bg-emerald-50/40 p-3.5 rounded-xl border border-emerald-200/60">
                  <div className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>কোন কোন রোগের জন্য কার্যকরী (উপকারিতা):</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {activePoint.primaryIndicationsBn.map((ind, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-lg bg-white text-emerald-900 text-xs font-medium border border-emerald-200 shadow-2xs"
                      >
                        ✓ {ind}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Hadith Reference if available */}
              {activePoint.hadithReferenceBn && (
                <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 text-teal-950 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-teal-900">
                    <BookOpen className="w-4 h-4 text-teal-700" />
                    <span>হাদিসের প্রামাণ্যতা ও নির্দেশনা:</span>
                  </div>
                  <p className="text-teal-800 leading-relaxed italic bg-white/70 p-2 rounded-lg border border-teal-100">
                    "{activePoint.hadithReferenceBn}"
                  </p>
                </div>
              )}

              {/* Cautions */}
              {activePoint.cautionsBn && (
                <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>{activePoint.cautionsBn}</span>
                </div>
              )}

              <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-100 flex justify-between items-center">
                <span>যাচাইকারী: {activePoint.reviewedBy}</span>
                <span className="capitalize">অঞ্চল: {activePoint.bodyRegion}</span>
              </div>
            </div>
          ) : (
            <div className="text-center py-14 text-slate-400 space-y-3">
              <MapPin className="w-12 h-12 mx-auto text-slate-300 animate-bounce" />
              <div>
                <p className="text-sm font-bold text-slate-700">
                  যেকোনো পয়েন্টে ক্লিক করুন
                </p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                  পয়েন্টের আরবি নাম, অবস্থান, রোগ নিরাময়ে কার্যকারিতা এবং হাদিসের রেফারেন্স দেখার জন্য বডি ম্যাপের যেকোনো পয়েন্টে টাচ করুন।
                </p>
              </div>
            </div>
          )}

          {/* Bottom quick point pills in active view */}
          <div className="pt-3 mt-3 border-t border-slate-200">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>{viewOptions.find(v => v.id === activeView)?.labelBn} ({visiblePoints.length}টি পয়েন্ট):</span>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-200/60">
              {visiblePoints.map((p) => {
                const isSelected = selectedPointIds.includes(p.id);
                const isCurActive = activePoint?.id === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setActivePoint(p)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1 ${
                      isSelected
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : isCurActive
                        ? 'bg-blue-600 text-white'
                        : p.isSunnah
                        ? 'bg-teal-100 text-teal-900 hover:bg-teal-200 border border-teal-200'
                        : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
                    }`}
                  >
                    <span>#{p.number}</span>
                    <span className="truncate max-w-[90px]">{p.nameBn.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
