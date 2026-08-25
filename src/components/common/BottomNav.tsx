import React from 'react';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Search,
  Menu,
  FileSpreadsheet,
  MapPin,
  CalendarCheck
} from 'lucide-react';
import { ActiveTab } from './Sidebar';

interface BottomNavProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenSearch: () => void;
  onOpenMoreMenu: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  setActiveTab,
  onOpenSearch,
  onOpenMoreMenu,
}) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-lg md:hidden bottom-nav pb-safe">
      <div className="flex items-center justify-around h-16 px-2">
        {/* Dashboard */}
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center justify-center flex-1 py-1 text-[11px] font-medium transition-colors ${
            activeTab === 'dashboard' ? 'text-emerald-700 font-bold' : 'text-slate-500'
          }`}
        >
          <LayoutDashboard className="w-5 h-5 mb-0.5" />
          <span>হোম</span>
        </button>

        {/* Patients List */}
        <button
          onClick={() => setActiveTab('patients')}
          className={`flex flex-col items-center justify-center flex-1 py-1 text-[11px] font-medium transition-colors ${
            activeTab === 'patients' ? 'text-emerald-700 font-bold' : 'text-slate-500'
          }`}
        >
          <Users className="w-5 h-5 mb-0.5" />
          <span>রোগী</span>
        </button>

        {/* Center Primary Action: + New Patient */}
        <div className="flex-1 flex justify-center -mt-5">
          <button
            onClick={() => setActiveTab('new_patient')}
            className="w-13 h-13 rounded-full bg-linear-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/40 ring-4 ring-white active:scale-95 transition-transform"
            title="নতুন রোগী মূল্যায়ন"
          >
            <UserPlus className="w-6 h-6" />
          </button>
        </div>

        {/* Global Search */}
        <button
          onClick={onOpenSearch}
          className="flex flex-col items-center justify-center flex-1 py-1 text-[11px] font-medium text-slate-500 hover:text-slate-800"
        >
          <Search className="w-5 h-5 mb-0.5" />
          <span>খুঁজুন</span>
        </button>

        {/* More Menu */}
        <button
          onClick={onOpenMoreMenu}
          className="flex flex-col items-center justify-center flex-1 py-1 text-[11px] font-medium text-slate-500 hover:text-slate-800"
        >
          <Menu className="w-5 h-5 mb-0.5" />
          <span>মেনু</span>
        </button>
      </div>
    </div>
  );
};
