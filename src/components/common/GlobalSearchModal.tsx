import React, { useState, useEffect } from 'react';
import {
  Search,
  X,
  User,
  Activity,
  FileSpreadsheet,
  MapPin,
  Calendar,
  Phone,
  ArrowRight
} from 'lucide-react';
import { ConditionItem, HijamaPoint, Patient, Protocol, TreatmentSession } from '../../types';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  patients: Patient[];
  conditions: ConditionItem[];
  protocols: Protocol[];
  points: HijamaPoint[];
  sessions: TreatmentSession[];
  onSelectPatient: (patient: Patient) => void;
  onSelectProtocol: (protocol: Protocol) => void;
  onSelectPoint: (point: HijamaPoint) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  patients,
  conditions,
  protocols,
  points,
  sessions,
  onSelectPatient,
  onSelectProtocol,
  onSelectPoint,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (!isOpen) {
          // Trigger open via parent
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();

  const filteredPatients = q
    ? patients.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.phone.includes(q) ||
          p.serialNo.toString().includes(q) ||
          p.address.toLowerCase().includes(q)
      )
    : patients.slice(0, 4);

  const filteredConditions = q
    ? conditions.filter(
        (c) =>
          c.nameBn.toLowerCase().includes(q) ||
          c.nameEn.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)
      )
    : conditions.slice(0, 3);

  const filteredProtocols = q
    ? protocols.filter(
        (p) =>
          p.nameBn.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      )
    : protocols.slice(0, 3);

  const filteredPoints = q
    ? points.filter(
        (pt) =>
          pt.nameBn.toLowerCase().includes(q) ||
          pt.code.toLowerCase().includes(q) ||
          pt.number.toString().includes(q) ||
          (pt.nameAr && pt.nameAr.includes(q))
      )
    : points.slice(0, 3);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-200 gap-3 bg-slate-50/50">
          <Search className="w-5 h-5 text-emerald-600 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="রোগীর নাম, মোবাইল নম্বর, সমস্যা বা হিজামা পয়েন্ট খুঁজুন..."
            className="w-full bg-transparent text-slate-800 text-sm sm:text-base focus:outline-hidden placeholder:text-slate-400"
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-xs font-semibold px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-md cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Results Container */}
        <div className="overflow-y-auto p-4 space-y-5 divide-y divide-slate-100">
          {/* Patients Category */}
          {filteredPatients.length > 0 && (
            <div className="pt-2 first:pt-0">
              <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                <span className="flex items-center gap-1.5 text-emerald-800">
                  <User className="w-3.5 h-3.5" /> রোগী ({filteredPatients.length})
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {filteredPatients.map((patient) => (
                  <button
                    key={patient.id}
                    onClick={() => {
                      onSelectPatient(patient);
                      onClose();
                    }}
                    className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-emerald-50/70 border border-slate-200/70 hover:border-emerald-300 text-left transition-all group cursor-pointer bg-white"
                  >
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0">
                      #{patient.serialNo}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-slate-800 truncate group-hover:text-emerald-700">
                        {patient.name}
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                        <span>{patient.age} বছর</span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5">
                          <Phone className="w-2.5 h-2.5 inline" /> {patient.phone}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Protocols Category */}
          {filteredProtocols.length > 0 && (
            <div className="pt-4">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5 text-blue-800">
                <FileSpreadsheet className="w-3.5 h-3.5" /> অনুমোদিত প্রোটোকল ({filteredProtocols.length})
              </div>
              <div className="space-y-1.5">
                {filteredProtocols.map((proto) => (
                  <button
                    key={proto.id}
                    onClick={() => {
                      onSelectProtocol(proto);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-blue-50/70 border border-slate-200/70 text-left transition-colors cursor-pointer group"
                  >
                    <div>
                      <div className="text-sm font-medium text-slate-800 group-hover:text-blue-700">
                        {proto.nameBn}
                      </div>
                      <div className="text-xs text-slate-500">
                        ক্যাটাগরি: {proto.category} • {proto.approvedPointIds.length}টি অনুমোদিত পয়েন্ট
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Hijama Points Category */}
          {filteredPoints.length > 0 && (
            <div className="pt-4">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5 text-teal-800">
                <MapPin className="w-3.5 h-3.5" /> হিজামা পয়েন্ট ({filteredPoints.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {filteredPoints.map((pt) => (
                  <button
                    key={pt.id}
                    onClick={() => {
                      onSelectPoint(pt);
                      onClose();
                    }}
                    className="p-2.5 rounded-xl hover:bg-teal-50 border border-slate-200/70 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-teal-700 bg-teal-100 px-1.5 py-0.5 rounded">
                        #{pt.number}
                      </span>
                      {pt.isSunnah && (
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-1 rounded">
                          সুন্নাহ
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-semibold text-slate-800 mt-1 truncate">
                      {pt.nameBn}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      ভিউ: {pt.view === 'back' ? 'পিঠ' : pt.view === 'front' ? 'সামনে' : 'পার্শ্ব'}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* No results */}
          {filteredPatients.length === 0 &&
            filteredProtocols.length === 0 &&
            filteredPoints.length === 0 && (
              <div className="text-center py-8 text-slate-500">
                <Search className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-medium">
                  "{query}" দিয়ে কোনো তথ্য পাওয়া যায়নি।
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  বানান ঠিক রেখে বা ফোন নম্বর দিয়ে পুনরায় চেষ্টা করুন।
                </p>
              </div>
            )}
        </div>

        {/* Footer shortcuts */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex items-center justify-between">
          <span>চাঁদপুর হিজামা সেন্টার গ্লোবাল সার্চ</span>
          <span className="text-[11px] text-slate-400">
            Esc বোতাম চেপে বন্ধ করুন
          </span>
        </div>
      </div>
    </div>
  );
};
