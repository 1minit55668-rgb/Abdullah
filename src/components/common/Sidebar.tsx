import React from 'react';
import {
  LayoutDashboard,
  UserPlus,
  Users,
  FileSpreadsheet,
  Activity,
  CalendarCheck,
  MapPin,
  Settings,
  HelpCircle,
  Sparkles,
  ClipboardList,
  BookOpen
} from 'lucide-react';

export type ActiveTab =
  | 'dashboard'
  | 'new_patient'
  | 'patients'
  | 'doctors'
  | 'notes'
  | 'protocols'
  | 'bodymap'
  | 'sunnah'
  | 'followups'
  | 'settings'
  | 'reports';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  pendingFollowupCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  pendingFollowupCount,
}) => {
  const menuItems = [
    {
      id: 'dashboard' as ActiveTab,
      labelBn: 'ড্যাশবোর্ড',
      icon: LayoutDashboard,
      badge: undefined,
    },
    {
      id: 'new_patient' as ActiveTab,
      labelBn: 'নতুন রোগী ও সেশন',
      icon: UserPlus,
      highlight: true,
    },
    {
      id: 'patients' as ActiveTab,
      labelBn: 'রোগী তালিকা ও রেকর্ড',
      icon: Users,
      badge: undefined,
    },
    {
      id: 'doctors' as ActiveTab,
      labelBn: 'ডাক্তার ডিরেক্টরি',
      icon: Activity,
      badge: 'যোগাযোগ',
    },
    {
      id: 'notes' as ActiveTab,
      labelBn: 'ক্লিনিক্যাল নোটবুক',
      icon: ClipboardList,
      badge: undefined,
    },
    {
      id: 'sunnah' as ActiveTab,
      labelBn: 'সুন্নাহ পয়েন্ট ও হাদিস',
      icon: BookOpen,
      badge: 'সুন্নাহ',
    },
    {
      id: 'bodymap' as ActiveTab,
      labelBn: 'হিজামা পয়েন্ট ও ম্যাপ',
      icon: MapPin,
      badge: undefined,
    },
    {
      id: 'protocols' as ActiveTab,
      labelBn: 'প্রোটোকল লাইব্রেরি',
      icon: FileSpreadsheet,
      badge: undefined,
    },
    {
      id: 'followups' as ActiveTab,
      labelBn: 'ফলো-আপ শিডিউল',
      icon: CalendarCheck,
      badge: pendingFollowupCount > 0 ? pendingFollowupCount : undefined,
    },
    {
      id: 'settings' as ActiveTab,
      labelBn: 'সেটিংস ও লোগো পরিবর্তন',
      icon: Settings,
      badge: undefined,
    },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200/80 shrink-0 hidden md:flex flex-col justify-between py-5 px-4 min-h-[calc(100vh-4rem)]">
      <div className="space-y-6">
        {/* Quick Action Button */}
        <button
          onClick={() => setActiveTab('new_patient')}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-sm shadow-md shadow-emerald-700/20 active:scale-98 transition-all cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>+ নতুন রোগী মূল্যায়ন</span>
        </button>

        {/* Navigation list */}
        <div className="space-y-1">
          <div className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            প্রধান মেনু
          </div>

          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800 font-bold shadow-xs border border-emerald-200/60'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? 'text-emerald-600' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.labelBn}</span>
                </div>

                {item.badge !== undefined && (
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${
                    item.badge === 'সুন্নাহ'
                      ? 'bg-teal-50 text-teal-800 border-teal-200'
                      : 'bg-amber-100 text-amber-800 border-amber-300'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clinical Support Badge */}
      <div className="mt-6 p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200/70 text-emerald-950 text-xs space-y-1.5">
        <div className="flex items-center gap-1.5 font-bold text-emerald-800">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>চাঁদপুর হিজামা সেন্টার</span>
        </div>
        <p className="text-[11px] text-emerald-700/90 leading-relaxed">
          সুন্নাহভিত্তিক নির্ভরযোগ্য হিজামা ও আধুনিক কাপিং থেরাপি ক্লিনিক্যাল সলিউশন।
        </p>
      </div>
    </aside>
  );
};
