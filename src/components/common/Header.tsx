import React from 'react';
import {
  Search,
  Bell,
  Info,
  LogOut,
  Shield,
  User as UserIcon,
  CheckCircle2,
  Calendar,
  Phone,
  Sparkles,
  Download
} from 'lucide-react';
import { CenterInfo, User } from '../../types';
import { AppLogo } from './AppLogo';
import { DateClockWidget } from './DateClockWidget';

interface HeaderProps {
  centerInfo: CenterInfo;
  currentUser: User | null;
  onOpenSearch: () => void;
  onOpenCenterInfo: () => void;
  onOpenNotifications: () => void;
  onLogout: () => void;
  pendingNotificationsCount: number;
  onInstallPwa?: () => void;
  canInstallPwa?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  centerInfo,
  currentUser,
  onOpenSearch,
  onOpenCenterInfo,
  onOpenNotifications,
  onLogout,
  pendingNotificationsCount,
  onInstallPwa,
  canInstallPwa,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 shadow-xs backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo and Brand with Arabic Calligraphy & Custom Logo */}
          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={onOpenCenterInfo}
          >
            <AppLogo
              size="sm"
              variant="full"
              customLogoUrl={centerInfo.logoUrl}
              customName={centerInfo.name}
              customSubtitle="সুন্নাহ ও আধুনিক কাপিং থেরাপি"
            />
          </div>

          {/* Live Clock & Triple Date Compact Indicator */}
          <div className="hidden xl:block">
            <DateClockWidget variant="compact" />
          </div>

          {/* Quick Search Bar Button */}
          <div className="flex-1 max-w-sm mx-2 sm:mx-4">
            <button
              onClick={onOpenSearch}
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-100/90 hover:bg-slate-200/80 border border-slate-200/60 text-slate-500 text-sm transition-all focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 cursor-pointer shadow-xs"
            >
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="truncate">রোগী, মোবাইল বা সমস্যা খুঁজুন...</span>
              </div>
              <kbd className="hidden md:inline-flex items-center gap-0.5 text-[10px] font-medium text-slate-400 bg-white px-1.5 py-0.5 rounded-sm border border-slate-200">
                ⌘K
              </kbd>
            </button>
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Install App Button if installable */}
            {canInstallPwa && onInstallPwa && (
              <button
                onClick={onInstallPwa}
                title="অ্যাপ ফোনে বা কম্পিউটারে ইনস্টল করুন"
                className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-xs cursor-pointer transition-colors shadow-2xs"
              >
                <Download className="w-3.5 h-3.5 text-emerald-600" />
                <span>ইন্সটল অ্যাপ</span>
              </button>
            )}

            {/* Center Info Icon */}
            <button
              onClick={onOpenCenterInfo}
              title="সেন্টারের পরিচিতি ও হাদিস"
              className="p-2 rounded-xl text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 transition-colors relative cursor-pointer"
            >
              <Info className="w-5 h-5" />
            </button>

            {/* Notifications */}
            <button
              onClick={onOpenNotifications}
              title="নোটিফিকেশন ও বকেয়া ফলো-আপ"
              className="p-2 rounded-xl text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 transition-colors relative cursor-pointer"
            >
              <Bell className="w-5 h-5" />
              {pendingNotificationsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white ring-2 ring-white">
                  {pendingNotificationsCount}
                </span>
              )}
            </button>

            <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block"></div>

            <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block"></div>

            {/* User Profile Badge */}
            {currentUser && (
              <div className="flex items-center gap-2 pl-1">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm border border-emerald-200">
                  {currentUser.name.charAt(0)}
                </div>
                <div className="hidden lg:block text-left">
                  <div className="text-xs font-semibold text-slate-800 leading-none truncate max-w-[120px]">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] font-medium text-emerald-600 uppercase tracking-wider mt-0.5">
                    {currentUser.role === 'ADMIN' ? 'অ্যাডমিন / থেরাপিস্ট' : currentUser.role}
                  </div>
                </div>

                <button
                  onClick={onLogout}
                  title="লগআউট"
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer ml-1"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
