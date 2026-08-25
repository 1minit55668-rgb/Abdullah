import React, { useState, useRef } from 'react';
import {
  Settings,
  Download,
  Upload,
  Shield,
  Save,
  Clock,
  User,
  Phone,
  MapPin,
  CheckCircle2,
  Database,
  Lock,
  RefreshCw,
  Camera,
  Image as ImageIcon,
  Trash2,
  Sparkles,
  FileImage
} from 'lucide-react';
import { CenterInfo, SystemAuditLog } from '../../types';

interface SettingsViewProps {
  centerInfo: CenterInfo;
  onUpdateCenterInfo: (info: CenterInfo) => void;
  auditLogs: SystemAuditLog[];
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  centerInfo,
  onUpdateCenterInfo,
  auditLogs,
}) => {
  const [formData, setFormData] = useState<CenterInfo>(centerInfo);
  const [isSaving, setIsSaving] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string>(centerInfo.logoUrl || '');
  const [therapistPhotoPreview, setTherapistPhotoPreview] = useState<string>(centerInfo.therapistPhotoUrl || '');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  const logoFileInputRef = useRef<HTMLInputElement>(null);
  const therapistPhotoInputRef = useRef<HTMLInputElement>(null);

  // Handle Logo Upload from Gallery / Device
  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('ছবির সাইজ সর্বোচ্চ ৫ মেগাবাইট (5MB) হতে পারবে।');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setLogoPreview(base64);
        setFormData((prev) => ({ ...prev, logoUrl: base64 }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Therapist Photo Upload from Gallery / Device
  const handleTherapistPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('ছবির সাইজ সর্বোচ্চ ৫ মেগাবাইট (5MB) হতে পারবে।');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setTherapistPhotoPreview(base64);
        setFormData((prev) => ({ ...prev, therapistPhotoUrl: base64 }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Preset Logos
  const presetLogos = [
    {
      id: 'default-arabic',
      name: 'আরবি ক্যালিগ্রাফি (ح)',
      url: '',
    },
    {
      id: 'hijama-cup',
      name: 'হিজামা কাপ প্রতীক',
      url: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=150&auto=format&fit=crop&q=80',
    },
    {
      id: 'herbal-shield',
      name: 'ভেষজ ও সুন্নাহ গার্ড',
      url: 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?w=150&auto=format&fit=crop&q=80',
    },
  ];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccessMsg(null);
    try {
      const payload = {
        ...formData,
        logoUrl: logoPreview,
        therapistPhotoUrl: therapistPhotoPreview,
      };

      const res = await fetch('/api/center/info', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        onUpdateCenterInfo(payload);
        setSaveSuccessMsg('সেন্টারের লোগো ও সমস্ত তথ্য সফলভাবে সংরক্ষিত হয়েছে!');
        setTimeout(() => setSaveSuccessMsg(null), 4000);
      } else {
        // Local fallback update
        onUpdateCenterInfo(payload);
        setSaveSuccessMsg('সেন্টারের তথ্য সংরক্ষিত হয়েছে!');
        setTimeout(() => setSaveSuccessMsg(null), 4000);
      }
    } catch (err) {
      console.error('Error saving center info:', err);
      // Fallback
      onUpdateCenterInfo({
        ...formData,
        logoUrl: logoPreview,
        therapistPhotoUrl: therapistPhotoPreview,
      });
      setSaveSuccessMsg('সেন্টারের তথ্য ডিভাইসে সংরক্ষিত হয়েছে!');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportBackup = async () => {
    try {
      const res = await fetch('/api/backup/export');
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chandpur_hijama_backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Backup export error:', err);
      alert('ব্যাকআপ ডাউনলোড করতে ত্রুটি হয়েছে।');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in duration-150">
      {/* Header */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
            <Settings className="w-5 h-5 text-emerald-600" />
            সেন্টার সেটিংস, লোগো ও ডেটা ব্যাকআপ
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            গ্যালারি থেকে লোগো ও ছবি আপলোড, চেম্বার পরিচিতি এবং সিস্টেম অডিট ম্যানেজমেন্ট।
          </p>
        </div>
      </div>

      {saveSuccessMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-xs animate-in slide-in-from-top duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* SECTION 1: LOGO & PROFILE IMAGE UPLOAD */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 pb-3">
            <Camera className="w-4 h-4 text-emerald-600" />
            সেন্টারের লোগো ও থেরাপিস্টের ছবি পরিবর্তন (গ্যালারি থেকে)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Center Logo Upload Box */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  সেন্টার লোগো (Header & Reports)
                </label>
                <span className="text-[10px] text-slate-400">JPG, PNG বা WebP</span>
              </div>

              <div className="flex items-center gap-4">
                {/* Logo Preview Avatar */}
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white font-bold text-2xl shadow-md overflow-hidden ring-4 ring-emerald-100 border border-emerald-300 shrink-0 relative group">
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="Logo Preview"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="font-arabic text-3xl">ح</span>
                  )}
                </div>

                <div className="space-y-2 flex-1">
                  <input
                    type="file"
                    ref={logoFileInputRef}
                    accept="image/*"
                    onChange={handleLogoFileChange}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => logoFileInputRef.current?.click()}
                    className="w-full px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-all active:scale-95"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>গ্যালারি থেকে লোগো নির্বাচন</span>
                  </button>

                  {logoPreview && (
                    <button
                      type="button"
                      onClick={() => {
                        setLogoPreview('');
                        setFormData((prev) => ({ ...prev, logoUrl: '' }));
                      }}
                      className="w-full px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer border border-rose-200 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>লোগো রিমুভ / ডিফল্ট</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Direct Image URL input fallback */}
              <div className="pt-2">
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  অথবা ছবির অনলাইন লিঙ্ক (Image URL):
                </label>
                <input
                  type="url"
                  value={logoPreview}
                  onChange={(e) => {
                    setLogoPreview(e.target.value);
                    setFormData((prev) => ({ ...prev, logoUrl: e.target.value }));
                  }}
                  placeholder="https://example.com/logo.png"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            {/* Therapist Profile Picture Box */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  থেরাপিস্টের প্রোফাইল ছবি
                </label>
                <span className="text-[10px] text-slate-400">চিকিৎসক পরিচিতি</span>
              </div>

              <div className="flex items-center gap-4">
                {/* Photo Preview Avatar */}
                <div className="w-20 h-20 rounded-2xl bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-xl shadow-md overflow-hidden ring-4 ring-slate-100 border border-slate-300 shrink-0">
                  {therapistPhotoPreview ? (
                    <img
                      src={therapistPhotoPreview}
                      alt="Therapist Photo"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <User className="w-9 h-9 text-slate-400" />
                  )}
                </div>

                <div className="space-y-2 flex-1">
                  <input
                    type="file"
                    ref={therapistPhotoInputRef}
                    accept="image/*"
                    onChange={handleTherapistPhotoChange}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => therapistPhotoInputRef.current?.click()}
                    className="w-full px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-all active:scale-95"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>গ্যালারি থেকে ছবি নির্বাচন</span>
                  </button>

                  {therapistPhotoPreview && (
                    <button
                      type="button"
                      onClick={() => {
                        setTherapistPhotoPreview('');
                        setFormData((prev) => ({ ...prev, therapistPhotoUrl: '' }));
                      }}
                      className="w-full px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer border border-rose-200 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>ছবি রিমুভ করুন</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Direct Photo URL */}
              <div className="pt-2">
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  অথবা প্রফেশনাল ফটো লিঙ্ক (URL):
                </label>
                <input
                  type="url"
                  value={therapistPhotoPreview}
                  onChange={(e) => {
                    setTherapistPhotoPreview(e.target.value);
                    setFormData((prev) => ({ ...prev, therapistPhotoUrl: e.target.value }));
                  }}
                  placeholder="https://example.com/doctor.jpg"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: CENTER & THERAPIST DETAILS */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 pb-3">
            <User className="w-4 h-4 text-emerald-600" />
            সেন্টার ও থেরাপিস্টের তথ্য
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                সেন্টারের নাম
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                প্রধান থেরাপিস্টের নাম
              </label>
              <input
                type="text"
                value={formData.therapistName}
                onChange={(e) => setFormData({ ...formData, therapistName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                মোবাইল নম্বর (হটলাইন)
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                পদবি ও সার্টিফিকেশন
              </label>
              <input
                type="text"
                value={formData.therapistTitle}
                onChange={(e) => setFormData({ ...formData, therapistTitle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                চেম্বারের পূর্ণ ঠিকানা
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                সেন্টারের বিশেষ পরিচিতি ও স্লোগান
              </label>
              <textarea
                rows={2}
                value={formData.aboutHijama}
                onChange={(e) => setFormData({ ...formData, aboutHijama: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-100">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm rounded-xl flex items-center gap-2 cursor-pointer shadow-md shadow-emerald-700/20 transition-all active:scale-95 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'সংরক্ষণ হচ্ছে...' : 'সকল তথ্য ও লোগো সংরক্ষণ করুন'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Database Backup & Export Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 pb-3">
          <Database className="w-4 h-4 text-emerald-600" />
          ডেটাবেস ব্যাকআপ ও রপ্তানি (Full JSON Backup)
        </h3>

        <p className="text-xs text-slate-600 leading-relaxed">
          আপনার সেন্টারের সমস্ত রোগীর তথ্য, সেশন রেকর্ড, প্রোটোকল ও লগ একটি সুরক্ষিত JSON ফাইলে ব্যাকআপ ডাউনলোড করে সংরক্ষণ করতে পারেন।
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            onClick={handleExportBackup}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-xl flex items-center gap-2 cursor-pointer shadow-xs transition-colors"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>সম্পূর্ণ ডেটাবেস ব্যাকআপ ডাউনলোড করুন</span>
          </button>
        </div>
      </div>

      {/* Audit Logs */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 pb-3">
          <Clock className="w-4 h-4 text-emerald-600" />
          সিস্টেম অডিট লগ ({auditLogs.length})
        </h3>

        <div className="space-y-2 max-h-56 overflow-y-auto">
          {auditLogs.map((log) => (
            <div
              key={log.id}
              className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs flex items-center justify-between"
            >
              <div>
                <span className="font-semibold text-slate-800">{log.action}</span>
                <span className="text-slate-500 ml-2">{log.details}</span>
              </div>
              <span className="text-[11px] text-slate-400">
                {new Date(log.timestamp).toLocaleString('bn-BD')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
