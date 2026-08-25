import React, { useState } from 'react';
import {
  Users,
  Search,
  UserPlus,
  Phone,
  MapPin,
  Calendar,
  Clock,
  Printer,
  Plus,
  ArrowRight,
  Filter,
  FileText,
  HeartPulse,
  Activity
} from 'lucide-react';
import { Patient, TreatmentSession } from '../../types';

interface PatientDirectoryProps {
  patients: Patient[];
  sessions: TreatmentSession[];
  onAddNewPatient: () => void;
  onSelectPatient: (patient: Patient) => void;
  onPrintSession: (session: TreatmentSession, patient: Patient) => void;
}

export const PatientDirectory: React.FC<PatientDirectoryProps> = ({
  patients,
  sessions,
  onAddNewPatient,
  onSelectPatient,
  onPrintSession,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [genderFilter, setGenderFilter] = useState<'all' | 'male' | 'female'>('all');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  const q = searchQuery.trim().toLowerCase();

  const filteredPatients = patients.filter((p) => {
    const matchSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.phone.includes(q) ||
      p.serialNo.toString().includes(q) ||
      p.address.toLowerCase().includes(q);

    const matchGender = genderFilter === 'all' || p.gender === genderFilter;

    return matchSearch && matchGender;
  });

  const patientSessions = selectedPatient
    ? sessions.filter((s) => s.patientId === selectedPatient.id)
    : [];

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Top Header & Search Controller */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-600" />
            রোগী তালিকা ও চিকিৎসা রেকর্ড ({patients.length})
          </h2>
          <p className="text-xs text-slate-500">
            নিবন্ধিত সকল রোগীর প্রোফাইল, চিকিৎসার ইতিহাস ও ফলো-আপ ট্র্যাকিং।
          </p>
        </div>

        <button
          onClick={onAddNewPatient}
          className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-emerald-700/20 cursor-pointer transition-all active:scale-95"
        >
          <UserPlus className="w-4 h-4" />
          <span>+ নতুন রোগী নিবন্ধন</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-8 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="রোগীর নাম, মোবাইল নম্বর বা সিরিয়াল দিয়ে সার্চ করুন..."
            className="w-full pl-10 pr-4 py-2.5 bg-white rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 shadow-xs"
          />
        </div>

        <div className="sm:col-span-4 flex items-center bg-white p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => setGenderFilter('all')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              genderFilter === 'all'
                ? 'bg-emerald-100 text-emerald-900'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            সকল ({patients.length})
          </button>
          <button
            onClick={() => setGenderFilter('male')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              genderFilter === 'male'
                ? 'bg-emerald-100 text-emerald-900'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            পুরুষ ({patients.filter((p) => p.gender === 'male').length})
          </button>
          <button
            onClick={() => setGenderFilter('female')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              genderFilter === 'female'
                ? 'bg-emerald-100 text-emerald-900'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            মহিলা ({patients.filter((p) => p.gender === 'female').length})
          </button>
        </div>
      </div>

      {/* Main Grid: Patients List & Patient Detail Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Patient Cards List */}
        <div className="lg:col-span-6 space-y-3">
          {filteredPatients.map((patient) => {
            const count = sessions.filter((s) => s.patientId === patient.id).length;
            const isSelected = selectedPatient?.id === patient.id;

            return (
              <div
                key={patient.id}
                onClick={() => setSelectedPatient(patient)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer bg-white ${
                  isSelected
                    ? 'border-emerald-600 ring-2 ring-emerald-500/20 shadow-md bg-emerald-50/20'
                    : 'border-slate-200 hover:border-emerald-300 hover:shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 font-bold text-sm flex items-center justify-center shrink-0 border border-emerald-200">
                      #{patient.serialNo}
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900 text-base">
                        {patient.name}
                      </h3>
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2 mt-0.5">
                        <span>{patient.age} বছর</span>
                        <span>•</span>
                        <span>{patient.gender === 'male' ? 'পুরুষ' : 'মহিলা'}</span>
                        <span>•</span>
                        <span className="font-semibold text-emerald-700">
                          রক্ত: {patient.bloodGroup || 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span className="text-xs font-semibold px-2 py-1 rounded-full bg-slate-100 text-slate-700">
                    {count}টি সেশন
                  </span>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-emerald-600" />
                    <strong>{patient.phone}</strong>
                  </span>
                  <span className="flex items-center gap-1 text-slate-500 truncate max-w-[160px]">
                    <MapPin className="w-3.5 h-3.5" />
                    {patient.address}
                  </span>
                </div>
              </div>
            );
          })}

          {filteredPatients.length === 0 && (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 text-slate-400">
              <Users className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-700">
                কোনো রোগী পাওয়া যায়নি
              </p>
              <p className="text-xs text-slate-400 mt-1">
                ভিন্ন নাম বা ফোন নম্বর দিয়ে সার্চ করুন।
              </p>
            </div>
          )}
        </div>

        {/* Selected Patient Details & History Timeline */}
        <div className="lg:col-span-6 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          {selectedPatient ? (
            <div className="space-y-6">
              {/* Profile Card */}
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-bold">
                        সিরিয়াল #{selectedPatient.serialNo}
                      </span>
                      <span className="text-xs text-slate-400">
                        নিবন্ধন: {selectedPatient.registrationDate}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 mt-1">
                      {selectedPatient.name}
                    </h2>
                  </div>

                  <button
                    onClick={() => onSelectPatient(selectedPatient)}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>নতুন সেশন শুরু</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 mt-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div>
                    <strong>মোবাইল:</strong> {selectedPatient.phone}
                  </div>
                  <div>
                    <strong>বয়স ও লিঙ্গ:</strong> {selectedPatient.age} বছর ({selectedPatient.gender === 'male' ? 'পুরুষ' : 'মহিলা'})
                  </div>
                  <div>
                    <strong>ঠিকানা:</strong> {selectedPatient.address}
                  </div>
                  <div>
                    <strong>পেশা:</strong> {selectedPatient.occupation || 'N/A'}
                  </div>
                  {selectedPatient.emergencyContact?.name && (
                    <div className="col-span-2 text-[11px] text-slate-500 pt-1 border-t border-slate-200">
                      জরুরি যোগাযোগ: {selectedPatient.emergencyContact.name} ({selectedPatient.emergencyContact.relation}) - {selectedPatient.emergencyContact.phone}
                    </div>
                  )}
                </div>
              </div>

              {/* Sessions Timeline */}
              <div className="space-y-3">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-600" />
                  হিজামা সেশন হিস্ট্রি ({patientSessions.length})
                </h3>

                <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                  {patientSessions.map((session) => (
                    <div
                      key={session.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-bold text-slate-900 text-sm">
                          সেশন #{session.sessionNumber}: {session.mainComplaint}
                        </div>
                        <button
                          onClick={() => onPrintSession(session, selectedPatient)}
                          className="px-2.5 py-1 bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Printer className="w-3 h-3" />
                          <span>প্রেসক্রিপশন</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-3 text-slate-500 text-[11px]">
                        <span>তারিখ: {session.date}</span>
                        <span>•</span>
                        <span>{session.cupsUsedCount}টি কাপ</span>
                        <span>•</span>
                        <span>{session.cuppingTechnique}</span>
                      </div>

                      {session.treatmentNotes && (
                        <p className="text-slate-600 bg-white p-2 rounded border border-slate-100">
                          {session.treatmentNotes}
                        </p>
                      )}

                      {session.followUpDate && (
                        <div className="text-[11px] font-semibold text-amber-800">
                          ফলো-আপ নির্ধারিত: {session.followUpDate}
                        </div>
                      )}
                    </div>
                  ))}

                  {patientSessions.length === 0 && (
                    <div className="text-center py-6 text-slate-400">
                      কোনো পূর্ববর্তী সেশন রেকর্ড পাওয়া যায়নি।
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-20 text-slate-400 space-y-2">
              <Users className="w-12 h-12 mx-auto text-slate-300" />
              <p className="text-sm font-semibold text-slate-600">
                বাম পাশের তালিকা থেকে যেকোনো রোগীকে নির্বাচন করুন
              </p>
              <p className="text-xs text-slate-400">
                রোগীর পূর্ণ প্রোফাইল, প্রেসক্রিপশন ও সেশন টাইমলাইন দেখার জন্য।
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
