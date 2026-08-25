import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  Search,
  Plus,
  Edit3,
  Trash2,
  Share2,
  Stethoscope,
  Building,
  HeartPulse,
  Mail,
  Copy,
  Check,
  Star,
  FileSpreadsheet,
  Printer,
  ChevronRight
} from 'lucide-react';
import { Doctor, Patient } from '../../types';

interface DoctorDirectoryViewProps {
  doctors: Doctor[];
  patients: Patient[];
  onAddDoctor: (doc: Omit<Doctor, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateDoctor: (id: string, doc: Partial<Doctor>) => void;
  onDeleteDoctor: (id: string) => void;
}

export const DoctorDirectoryView: React.FC<DoctorDirectoryViewProps> = ({
  doctors,
  patients,
  onAddDoctor,
  onUpdateDoctor,
  onDeleteDoctor,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [referralDoctor, setReferralDoctor] = useState<Doctor | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [degreeBn, setDegreeBn] = useState('');
  const [specialtyBn, setSpecialtyBn] = useState('');
  const [specialtyCategory, setSpecialtyCategory] = useState<Doctor['specialtyCategory']>('orthopedic');
  const [phone, setPhone] = useState('');
  const [secondaryPhone, setSecondaryPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [hospitalOrChamberBn, setHospitalOrChamberBn] = useState('');
  const [addressBn, setAddressBn] = useState('');
  const [visitingHoursBn, setVisitingHoursBn] = useState('');
  const [consultationFee, setConsultationFee] = useState<number | undefined>(undefined);
  const [notes, setNotes] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);

  // Referral Modal State
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [referralReason, setReferralReason] = useState<string>('');
  const [referralCopied, setReferralCopied] = useState(false);

  const specialties = [
    { id: 'all', label: 'সকল বিশেষজ্ঞ' },
    { id: 'orthopedic', label: 'অর্থোপেডিক ও মেরুদণ্ড' },
    { id: 'neuro', label: 'নিউরোলজি ও ব্রেন' },
    { id: 'medicine', label: 'মেডিসিন ও বাত-ব্যথা' },
    { id: 'surgery', label: 'জেনারেল সার্জারি' },
    { id: 'unani_ayurvedic', label: 'ইউনানি ও ভেষজ' },
    { id: 'cardiology', label: 'কার্ডিওলজি / হৃদরোগ' },
    { id: 'general', label: 'জেনারেল প্র্যাকটিশনার' },
  ];

  const filteredDoctors = doctors.filter((doc) => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      doc.name.toLowerCase().includes(q) ||
      doc.specialtyBn.toLowerCase().includes(q) ||
      doc.degreeBn.toLowerCase().includes(q) ||
      doc.hospitalOrChamberBn.toLowerCase().includes(q) ||
      doc.phone.includes(q) ||
      doc.addressBn.toLowerCase().includes(q);

    const matchCategory =
      selectedSpecialty === 'all' || doc.specialtyCategory === selectedSpecialty;

    return matchSearch && matchCategory;
  });

  const handleOpenAddModal = () => {
    setEditingDoctor(null);
    setName('');
    setDegreeBn('');
    setSpecialtyBn('');
    setSpecialtyCategory('orthopedic');
    setPhone('');
    setSecondaryPhone('');
    setWhatsapp('');
    setEmail('');
    setHospitalOrChamberBn('');
    setAddressBn('চাঁদপুর সদর');
    setVisitingHoursBn('');
    setConsultationFee(undefined);
    setNotes('');
    setIsFavorite(false);
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (doc: Doctor) => {
    setEditingDoctor(doc);
    setName(doc.name);
    setDegreeBn(doc.degreeBn);
    setSpecialtyBn(doc.specialtyBn);
    setSpecialtyCategory(doc.specialtyCategory);
    setPhone(doc.phone);
    setSecondaryPhone(doc.secondaryPhone || '');
    setWhatsapp(doc.whatsapp || '');
    setEmail(doc.email || '');
    setHospitalOrChamberBn(doc.hospitalOrChamberBn);
    setAddressBn(doc.addressBn);
    setVisitingHoursBn(doc.visitingHoursBn || '');
    setConsultationFee(doc.consultationFee);
    setNotes(doc.notes || '');
    setIsFavorite(!!doc.isFavorite);
    setIsAddModalOpen(true);
  };

  const handleSaveDoctor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      alert('অনুগ্রহ করে ডাক্তারের নাম ও মোবাইল নম্বর লিখুন।');
      return;
    }

    const payload = {
      name,
      degreeBn,
      specialtyBn: specialtyBn || 'বিশেষজ্ঞ চিকিৎসক',
      specialtyCategory,
      phone,
      secondaryPhone: secondaryPhone || undefined,
      whatsapp: whatsapp || phone.replace(/[^0-9]/g, ''),
      email: email || undefined,
      hospitalOrChamberBn: hospitalOrChamberBn || 'চেম্বার',
      addressBn: addressBn || 'চাঁদপুর',
      visitingHoursBn: visitingHoursBn || undefined,
      consultationFee: consultationFee || undefined,
      notes: notes || undefined,
      isFavorite,
    };

    if (editingDoctor) {
      onUpdateDoctor(editingDoctor.id, {
        ...payload,
        updatedAt: new Date().toISOString(),
      });
    } else {
      onAddDoctor(payload);
    }

    setIsAddModalOpen(false);
  };

  const handleOpenWhatsApp = (doc: Doctor) => {
    const rawNumber = (doc.whatsapp || doc.phone).replace(/[^0-9]/g, '');
    const cleanNumber = rawNumber.startsWith('88') ? rawNumber : `88${rawNumber}`;
    const text = encodeURIComponent(
      `আসসালামু আলাইকুম ${doc.name} স্যার,\nচাঁদপুর হিজামা সেন্টার থেকে থেরাপিস্ট মুহা. আব্দুল্লাহ যোগাযোগ করছি। একজন রোগীর ক্লিনিক্যাল রেফারাল ও পরামর্শের জন্য আপনার চেম্বারের সময়সূচি জানতে চাচ্ছিলাম। ধন্যবাদ।`
    );
    window.open(`https://wa.me/${cleanNumber}?text=${text}`, '_blank');
  };

  const handleOpenReferralModal = (doc: Doctor) => {
    setReferralDoctor(doc);
    setSelectedPatientId(patients[0]?.id || '');
    setReferralReason('হিজামা পরবর্তী বিশেষজ্ঞ পরামর্শ ও ক্লিনিক্যাল মূল্যায়নের জন্য রেফার করা হলো।');
    setReferralCopied(false);
  };

  const selectedPatient = patients.find((p) => p.id === selectedPatientId);

  const getReferralLetterText = () => {
    if (!referralDoctor) return '';
    return `[মেডিকেল রেফারাল স্লিপ]
প্রেরক: চাঁদপুর হিজামা সেন্টার (থেরাপিস্ট: মুহা. আব্দুল্লাহ, ফোন: 01876459553)
প্রতি: ${referralDoctor.name} (${referralDoctor.degreeBn})
চেম্বার: ${referralDoctor.hospitalOrChamberBn}, ${referralDoctor.addressBn}

রোগীর বিবরণ:
- নাম: ${selectedPatient?.name || 'রোগী'}
- বয়স: ${selectedPatient?.age || '--'} বছর | লিঙ্গ: ${selectedPatient?.gender === 'male' ? 'পুরুষ' : 'মহিলা'}
- মোবাইল: ${selectedPatient?.phone || '--'}
- রক্তের গ্রুপ: ${selectedPatient?.bloodGroup || '--'}

রেফারালের কারণ ও ক্লিনিক্যাল নোট:
${referralReason}

বিশেষ অনুরোধ: রোগীকে পরীক্ষা করে যথাযথ চিকিৎসা পরামর্শ দেওয়ার অনুরোধ করা হলো।
তারিখ: ${new Date().toLocaleDateString('bn-BD')}`;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Top Header */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md shadow-emerald-700/20 shrink-0">
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              ডাক্তার ডিরেক্টরি ও বিশেষজ্ঞ রেফারাল
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              অর্থোপেডিক, নিউরো, মেডিসিন ও বিশেষজ্ঞ চিকিৎসকদের যোগাযোগ, চেম্বার ও রেফারাল নেটওয়ার্ক ({doctors.length} জন)
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md cursor-pointer transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>+ নতুন ডাক্তার যোগ করুন</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Categories Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {specialties.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSpecialty(s.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedSpecialty === s.id
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ডাক্তারের নাম, চেম্বার বা ফোন খুঁজুন..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>
      </div>

      {/* Doctors Grid */}
      {filteredDoctors.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-dashed border-slate-300 text-center space-y-3">
          <Stethoscope className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-700">কোনো ডাক্তার পাওয়া যায়নি</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            এখানে আপনার পরিচিত চিকিৎসকদের তথ্য সংরক্ষণ করুন যাতে প্রয়োজনে রোগীদের দ্রুত যোগাযোগ ও রেফার করতে পারেন।
          </p>
          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>প্রথম ডাক্তারের তথ্য যোগ করুন</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
          {filteredDoctors.map((doc) => {
            return (
              <div
                key={doc.id}
                className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                {/* Doctor Info Header */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center justify-center font-black text-sm shrink-0">
                        {doc.name.charAt(3) || 'ডা'}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-extrabold text-slate-900 text-base">
                            {doc.name}
                          </h3>
                          {doc.isFavorite && (
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          )}
                        </div>
                        <p className="text-xs font-semibold text-emerald-700 mt-0.5">
                          {doc.specialtyBn}
                        </p>
                        <p className="text-[11px] text-slate-500">{doc.degreeBn}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEditModal(doc)}
                        title="সম্পাদনা করুন"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`${doc.name}-এর তথ্য মুছে ফেলতে চান?`)) {
                            onDeleteDoctor(doc.id);
                          }
                        }}
                        title="মুছে ফেলুন"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Chamber & Address */}
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2 font-medium text-slate-800">
                      <Building className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{doc.hospitalOrChamberBn}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{doc.addressBn}</span>
                    </div>

                    {doc.visitingHoursBn && (
                      <div className="flex items-center gap-2 text-slate-500">
                        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">{doc.visitingHoursBn}</span>
                      </div>
                    )}
                  </div>

                  {/* Notes if any */}
                  {doc.notes && (
                    <p className="text-[11px] text-slate-600 italic bg-amber-50/60 p-2 rounded-lg border border-amber-200/50">
                      নোট: {doc.notes}
                    </p>
                  )}
                </div>

                {/* Direct Action Buttons */}
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {/* Direct Call */}
                    <a
                      href={`tel:${doc.phone}`}
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{doc.phone}</span>
                    </a>

                    {/* WhatsApp Chat */}
                    <button
                      onClick={() => handleOpenWhatsApp(doc)}
                      title="হোয়াটসঅ্যাপে মেসেজ পাঠান"
                      className="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-300 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-teal-600" />
                      <span>WhatsApp</span>
                    </button>
                  </div>

                  {/* Referral generator button */}
                  <button
                    onClick={() => handleOpenReferralModal(doc)}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>রোগী রেফার করুন</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Doctor Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-emerald-600" />
                {editingDoctor ? 'ডাক্তারের তথ্য সম্পাদনা' : 'নতুন ডাক্তারের তথ্য যোগ করুন'}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 text-lg font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveDoctor} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    ডাক্তারের নাম *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="যেমন: ডা. মো. মিজানুর রহমান"
                    required
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    বিশেষজ্ঞ ক্যাটেগরি *
                  </label>
                  <select
                    value={specialtyCategory}
                    onChange={(e) => setSpecialtyCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs font-medium"
                  >
                    <option value="orthopedic">অর্থোপেডিক ও মেরুদণ্ড</option>
                    <option value="neuro">নিউরোলজি ও ব্রেন</option>
                    <option value="medicine">মেডিসিন ও বাত-ব্যথা</option>
                    <option value="surgery">জেনারেল সার্জারি</option>
                    <option value="unani_ayurvedic">ইউনানি ও ভেষজ</option>
                    <option value="cardiology">কার্ডিওলজি / হৃদরোগ</option>
                    <option value="general">জেনারেল প্র্যাকটিশনার</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    ডিগ্রি ও পদবী
                  </label>
                  <input
                    type="text"
                    value={degreeBn}
                    onChange={(e) => setDegreeBn(e.target.value)}
                    placeholder="যেমন: এমবিবিএস, এমএস (অর্থো)"
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    বিশেষজ্ঞ ফিল্ডের বিবরণ
                  </label>
                  <input
                    type="text"
                    value={specialtyBn}
                    onChange={(e) => setSpecialtyBn(e.target.value)}
                    placeholder="যেমন: হাড় ও জয়েন্ট বিশেষজ্ঞ সার্জন"
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    মোবাইল নম্বর *
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    required
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    হোয়াটসঅ্যাপ নম্বর
                  </label>
                  <input
                    type="text"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="88017XXXXXXXX"
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    হাসপাতাল / ডায়াগনস্টিক / চেম্বার
                  </label>
                  <input
                    type="text"
                    value={hospitalOrChamberBn}
                    onChange={(e) => setHospitalOrChamberBn(e.target.value)}
                    placeholder="যেমন: চাঁদপুর সদর হাসপাতাল / পপুলার"
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    রোগী দেখার সময়সূচি
                  </label>
                  <input
                    type="text"
                    value={visitingHoursBn}
                    onChange={(e) => setVisitingHoursBn(e.target.value)}
                    placeholder="যেমন: প্রতিদিন বিকাল ৫টা হতে রাত ৯টা"
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  চেম্বারের পূর্ণ ঠিকানা
                </label>
                <input
                  type="text"
                  value={addressBn}
                  onChange={(e) => setAddressBn(e.target.value)}
                  placeholder="যেমন: মিশন রোড, চাঁদপুর সদর, চাঁদপুর।"
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ক্লিনিক্যাল রেফারাল নোট ও বিশেষত্ব
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="যেমন: ডিস্ক প্রোল্যাপ্স ও জটিল বাতের রোগী রেফার করার জন্য..."
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="favDoctor"
                  checked={isFavorite}
                  onChange={(e) => setIsFavorite(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <label htmlFor="favDoctor" className="text-xs font-bold text-slate-700 cursor-pointer">
                  প্রিয় ও নিয়মিত রেফারাল ডাক্তার হিসেবে চিহ্নিত করুন
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs cursor-pointer"
                >
                  {editingDoctor ? 'হালনাগাদ করুন' : 'সংরক্ষণ করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Patient Referral Generator Modal */}
      {referralDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                মেডিকেল রেফারাল স্লিপ তৈরি
              </h3>
              <button
                onClick={() => setReferralDoctor(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 text-lg font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200 text-xs">
              <div className="font-bold text-emerald-950">
                রেফারকৃত চিকিৎসক: {referralDoctor.name}
              </div>
              <div className="text-emerald-800 mt-0.5">
                {referralDoctor.specialtyBn} • {referralDoctor.hospitalOrChamberBn}
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  রোগী নির্বাচন করুন *
                </label>
                <select
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 font-medium"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      #{p.serialNo} - {p.name} ({p.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  রেফারালের কারণ ও রোগীর পর্যবেক্ষণ
                </label>
                <textarea
                  rows={3}
                  value={referralReason}
                  onChange={(e) => setReferralReason(e.target.value)}
                  placeholder="রেফারালের কারণ লিখুন..."
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200"
                />
              </div>

              {/* Formatted Preview Box */}
              <div>
                <div className="flex items-center justify-between font-bold text-slate-700 mb-1">
                  <span>রেফারাল স্লিপ প্রিভিউ:</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(getReferralLetterText());
                      setReferralCopied(true);
                      setTimeout(() => setReferralCopied(false), 2000);
                    }}
                    className="text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer font-bold"
                  >
                    {referralCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>কপি সম্পন্ন!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>কপি করুন</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 font-mono text-[11px] whitespace-pre-wrap text-slate-700 max-h-40 overflow-y-auto">
                  {getReferralLetterText()}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setReferralDoctor(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                বন্ধ করুন
              </button>
              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>প্রিন্ট করুন</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
