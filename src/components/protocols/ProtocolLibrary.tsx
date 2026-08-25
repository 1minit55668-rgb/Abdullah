import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Search,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Clock,
  User,
  Plus,
  BookOpen
} from 'lucide-react';
import { HijamaPoint, Protocol } from '../../types';

interface ProtocolLibraryProps {
  protocols: Protocol[];
  points: HijamaPoint[];
  onSelectProtocolForSession?: (protocol: Protocol) => void;
}

export const ProtocolLibrary: React.FC<ProtocolLibraryProps> = ({
  protocols,
  points,
  onSelectProtocolForSession,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProtocol, setSelectedProtocol] = useState<Protocol | null>(protocols[0] || null);

  const q = searchQuery.trim().toLowerCase();
  const filteredProtocols = protocols.filter(
    (p) =>
      p.nameBn.toLowerCase().includes(q) ||
      p.nameEn.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
  );

  const approvedPoints = selectedProtocol
    ? points.filter((pt) => selectedProtocol.approvedPointIds.includes(pt.id))
    : [];

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
            অনুমোদিত হিজামা প্রোটোকল লাইব্রেরি ({protocols.length})
          </h2>
          <p className="text-xs text-slate-500">
            মুহা. আব্দুল্লাহ কর্তৃক ক্লিনিক্যালি ভেরিফায়েড সুন্নাহ ও মেডিকেল কাপিং প্রোটোকল।
          </p>
        </div>

        <div className="w-full sm:w-72 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="প্রোটোকল খুঁজুন..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
          />
        </div>
      </div>

      {/* Grid: Protocols list & Protocol Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left List */}
        <div className="lg:col-span-5 space-y-3">
          {filteredProtocols.map((proto) => {
            const isSelected = selectedProtocol?.id === proto.id;
            return (
              <div
                key={proto.id}
                onClick={() => setSelectedProtocol(proto)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer bg-white ${
                  isSelected
                    ? 'border-emerald-600 ring-2 ring-emerald-500/20 shadow-md bg-emerald-50/20'
                    : 'border-slate-200 hover:border-emerald-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                    {proto.category}
                  </span>
                  <span className="text-xs text-slate-400">
                    সংস্করণ v{proto.version}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-sm mt-1.5">
                  {proto.nameBn}
                </h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                  {proto.descriptionBn}
                </p>

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                  <span>অনুমোদিত পয়েন্ট: {proto.approvedPointIds.length}টি</span>
                  <span className="text-emerald-700 font-semibold">সেশন ব্যবধান: {proto.sessionIntervalDays} দিন</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Details */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          {selectedProtocol ? (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
                    ক্যাটাগরি: {selectedProtocol.category}
                  </span>
                  <span className="text-xs text-slate-500">
                    সর্বশেষ আপডেট: {selectedProtocol.lastUpdated}
                  </span>
                </div>

                <h2 className="text-xl font-bold text-slate-900 mt-2">
                  {selectedProtocol.nameBn}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedProtocol.nameEn}
                </p>

                <p className="text-xs text-slate-700 leading-relaxed mt-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  {selectedProtocol.descriptionBn}
                </p>
              </div>

              {/* Points in Protocol */}
              <div className="space-y-3">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  অনুমোদিত হিজামা পয়েন্টসমূহ ({approvedPoints.length}টি কাপ)
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {approvedPoints.map((pt) => (
                    <div
                      key={pt.id}
                      className="p-3 rounded-xl border border-slate-200 bg-white space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                          পয়েন্ট #{pt.number}
                        </span>
                        {pt.isSunnah && (
                          <span className="text-[10px] bg-teal-600 text-white font-semibold px-1.5 py-0.2 rounded">
                            সুন্নাহ
                          </span>
                        )}
                      </div>
                      <div className="font-semibold text-slate-800 text-xs">
                        {pt.nameBn}
                      </div>
                      <div className="text-[11px] text-slate-500 line-clamp-1">
                        {pt.descriptionBn}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Safety Rules & Contraindications */}
              {selectedProtocol.safetyRulesBn && selectedProtocol.safetyRulesBn.length > 0 && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 space-y-2">
                  <h4 className="font-bold text-amber-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-700" />
                    প্রোটোকল সংক্রান্ত নির্দিষ্ট সতর্কতা ও বিধিনিষেধ
                  </h4>
                  <ul className="text-xs space-y-1 list-disc list-inside text-amber-900">
                    {selectedProtocol.safetyRulesBn.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>যাচাইকারী: মুহা. আব্দুল্লাহ</span>
                <span>প্রস্তাবিত সেশন সংখ্যা: {selectedProtocol.suggestedSessionCount}টি</span>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 text-slate-400">
              প্রোটোকল নির্বাচন করুন
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
