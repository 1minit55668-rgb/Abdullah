import React, { useState } from 'react';
import {
  FileText,
  Plus,
  Pin,
  Search,
  Trash2,
  Edit3,
  Copy,
  Check,
  AlertCircle,
  Sparkles,
  Tag,
  Clock,
  Filter,
  Bookmark,
  Calendar
} from 'lucide-react';
import { ClinicalNote } from '../../types';

interface ClinicalNotesViewProps {
  notes: ClinicalNote[];
  onAddNote: (note: Omit<ClinicalNote, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateNote: (id: string, note: Partial<ClinicalNote>) => void;
  onDeleteNote: (id: string) => void;
}

export const ClinicalNotesView: React.FC<ClinicalNotesViewProps> = ({
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<ClinicalNote | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<ClinicalNote['category']>('patient_advice');
  const [priority, setPriority] = useState<ClinicalNote['priority']>('medium');
  const [color, setColor] = useState<ClinicalNote['color']>('emerald');
  const [isPinned, setIsPinned] = useState(false);

  const categories = [
    { id: 'all', label: 'সকল নোট' },
    { id: 'urgent', label: 'জরুরি সতর্কতা' },
    { id: 'patient_advice', label: 'রোগী পরামর্শ ও পথ্য' },
    { id: 'herbal_med', label: 'ভেষজ ও তৈল সমন্বয়' },
    { id: 'center_duty', label: 'সেন্টার ক্লিনিক্যাল ডিউটি' },
    { id: 'sunnah_tips', label: 'সুন্নাহ ও বরকত' },
  ];

  const filteredNotes = notes.filter((n) => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q);
    const matchCategory = selectedCategory === 'all' || n.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  // Sort pinned to top, then newest first
  const sortedNotes = [...filteredNotes].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const handleOpenAddModal = () => {
    setEditingNote(null);
    setTitle('');
    setContent('');
    setCategory('patient_advice');
    setPriority('medium');
    setColor('emerald');
    setIsPinned(false);
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (note: ClinicalNote) => {
    setEditingNote(note);
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category);
    setPriority(note.priority);
    setColor(note.color);
    setIsPinned(note.isPinned);
    setIsAddModalOpen(true);
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert('অনুগ্রহ করে নোটের শিরোনাম ও বিবরণ লিখুন।');
      return;
    }

    if (editingNote) {
      onUpdateNote(editingNote.id, {
        title,
        content,
        category,
        priority,
        color,
        isPinned,
        updatedAt: new Date().toISOString(),
      });
    } else {
      onAddNote({
        title,
        content,
        category,
        priority,
        color,
        isPinned,
      });
    }

    setIsAddModalOpen(false);
  };

  const handleCopyNote = (note: ClinicalNote) => {
    navigator.clipboard.writeText(`${note.title}\n\n${note.content}`);
    setCopiedId(note.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const colorStyles: Record<ClinicalNote['color'], { bg: string; border: string; badge: string; text: string }> = {
    emerald: {
      bg: 'bg-emerald-50/50',
      border: 'border-emerald-200',
      badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      text: 'text-emerald-900',
    },
    amber: {
      bg: 'bg-amber-50/50',
      border: 'border-amber-200',
      badge: 'bg-amber-100 text-amber-900 border-amber-300',
      text: 'text-amber-950',
    },
    blue: {
      bg: 'bg-blue-50/50',
      border: 'border-blue-200',
      badge: 'bg-blue-100 text-blue-800 border-blue-300',
      text: 'text-blue-950',
    },
    purple: {
      bg: 'bg-purple-50/50',
      border: 'border-purple-200',
      badge: 'bg-purple-100 text-purple-800 border-purple-300',
      text: 'text-purple-950',
    },
    rose: {
      bg: 'bg-rose-50/50',
      border: 'border-rose-200',
      badge: 'bg-rose-100 text-rose-800 border-rose-300',
      text: 'text-rose-950',
    },
    slate: {
      bg: 'bg-slate-50',
      border: 'border-slate-200',
      badge: 'bg-slate-100 text-slate-700 border-slate-300',
      text: 'text-slate-900',
    },
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Top Header */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-300">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                থেরাপিস্ট ক্লিনিক্যাল নোটবুক ও স্ক্র্যাচপ্যাড
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                রোগী পরামর্শ, জরুরি সতর্কতা, সুন্নাহ পথ্য ও সেন্টারের করণীয় লিখে রাখুন ({notes.length}টি নোট)
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md cursor-pointer transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>+ নতুন নোট লিখুন</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Categories Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === c.id
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="নোট খুঁজুন..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>
      </div>

      {/* Notes Grid */}
      {sortedNotes.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-dashed border-slate-300 text-center space-y-3">
          <FileText className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-700">কোনো নোট পাওয়া যায়নি</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            এখানে আপনার পছন্দের ক্লিনিক্যাল অবজারভেশন, পথ্য বা রোগীদের জন্য জরুরি নির্দেশনা লিখে রাখতে পারেন।
          </p>
          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>প্রথম নোটটি লিখুন</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedNotes.map((note) => {
            const currentStyle = colorStyles[note.color] || colorStyles.emerald;
            const isCopied = copiedId === note.id;

            return (
              <div
                key={note.id}
                className={`p-4 sm:p-5 rounded-2xl border ${currentStyle.border} ${currentStyle.bg} shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-3 relative group`}
              >
                {/* Pin & Actions Header */}
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {note.isPinned && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500 text-white shadow-2xs">
                          <Pin className="w-2.5 h-2.5 fill-current" />
                          পিন করা
                        </span>
                      )}

                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${currentStyle.badge}`}>
                        {categories.find((c) => c.id === note.category)?.label || note.category}
                      </span>

                      {note.priority === 'high' && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-rose-100 text-rose-800 border border-rose-200">
                          জরুরি
                        </span>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onUpdateNote(note.id, { isPinned: !note.isPinned })}
                        title={note.isPinned ? 'আনপিন করুন' : 'উপরে পিন করুন'}
                        className={`p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-white/80 cursor-pointer ${
                          note.isPinned ? 'text-amber-500' : ''
                        }`}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleCopyNote(note)}
                        title="কপি করুন"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-700 hover:bg-white/80 cursor-pointer"
                      >
                        {isCopied ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        onClick={() => handleOpenEditModal(note)}
                        title="সম্পাদনা করুন"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-white/80 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => {
                          if (confirm('আপনি কি এই নোটটি ডিলিট করতে চান?')) {
                            onDeleteNote(note.id);
                          }
                        }}
                        title="মুছে ফেলুন"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-white/80 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className={`font-bold text-sm sm:text-base ${currentStyle.text}`}>
                    {note.title}
                  </h3>

                  <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                    {note.content}
                  </p>
                </div>

                <div className="pt-2 border-t border-black/5 flex items-center justify-between text-[10px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(note.createdAt).toLocaleDateString('bn-BD')}
                  </span>
                  {isCopied && (
                    <span className="text-emerald-700 font-bold">কপি সম্পন্ন!</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Note Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600" />
                {editingNote ? 'নোট সম্পাদনা করুন' : 'নতুন ক্লিনিক্যাল নোট লিখুন'}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 text-lg font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveNote} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  নোটের শিরোনাম *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="যেমন: হিজামার পর ডায়েট পরামর্শ..."
                  required
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  নোটের বিস্তারিত বিবরণ *
                </label>
                <textarea
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="বিস্তারিত নোট লিখুন..."
                  required
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500/20 leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    ক্যাটেগরি
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs font-medium"
                  >
                    <option value="patient_advice">রোগী পরামর্শ ও পথ্য</option>
                    <option value="urgent">জরুরি সতর্কতা</option>
                    <option value="herbal_med">ভেষজ ও তৈল সমন্বয়</option>
                    <option value="center_duty">সেন্টার ক্লিনিক্যাল ডিউটি</option>
                    <option value="sunnah_tips">সুন্নাহ ও বরকত</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    অগ্রাধিকার (Priority)
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs font-medium"
                  >
                    <option value="low">সাধারণ (Low)</option>
                    <option value="medium">মাঝারি (Medium)</option>
                    <option value="high">উচ্চ / জরুরি (High)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                {/* Color tag picker */}
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-600 mr-1">রঙ:</span>
                  {(['emerald', 'amber', 'blue', 'purple', 'rose', 'slate'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-6 h-6 rounded-full border-2 transition-all cursor-pointer ${
                        c === 'emerald'
                          ? 'bg-emerald-500'
                          : c === 'amber'
                          ? 'bg-amber-500'
                          : c === 'blue'
                          ? 'bg-blue-500'
                          : c === 'purple'
                          ? 'bg-purple-500'
                          : c === 'rose'
                          ? 'bg-rose-500'
                          : 'bg-slate-500'
                      } ${color === c ? 'ring-2 ring-emerald-500 ring-offset-2 scale-110' : 'border-transparent'}`}
                    />
                  ))}
                </div>

                {/* Pin toggle */}
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPinned}
                    onChange={(e) => setIsPinned(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>উপরে পিন রাখুন</span>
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
                  {editingNote ? 'হালনাগাদ সংরক্ষণ করুন' : 'নোট সংরক্ষণ করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
