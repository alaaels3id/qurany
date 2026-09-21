import React, { useState, useEffect } from 'react';
import appLogo from '@/assets/icon.png';
import {
  Home,
  BookOpen,
  Mic2,
  Radio as RadioIcon,
  Heart,
  Settings,
} from 'lucide-react';
import { useTranslation } from '@/renderer/i18n';

export type PageId = 'home' | 'surahs' | 'reciters' | 'radio' | 'favorites' | 'settings';

interface SidebarProps {
  currentPage: PageId;
  onSelectPage: (page: PageId) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPage, onSelectPage }) => {
  const { t } = useTranslation();
  const [logoError, setLogoError] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial & periodic connectivity check
    const checkConnection = async () => {
      if (!navigator.onLine) {
        setIsOnline(false);
        return;
      }
      try {
        const res = await fetch('https://mp3quran.net/api/v3/radios?language=ar', {
          method: 'GET',
          cache: 'no-store',
          signal: AbortSignal.timeout(5000),
        });
        setIsOnline(res.ok);
      } catch {
        if (!navigator.onLine) {
          setIsOnline(false);
        }
      }
    };

    const interval = setInterval(checkConnection, 20000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  const navItems = [
    { id: 'home' as PageId, label: t('common.home'), icon: Home },
    { id: 'surahs' as PageId, label: t('common.surahs'), icon: BookOpen },
    { id: 'reciters' as PageId, label: t('common.reciters'), icon: Mic2 },
    { id: 'radio' as PageId, label: t('common.radios'), icon: RadioIcon },
    { id: 'favorites' as PageId, label: t('common.favorites'), icon: Heart },
    { id: 'settings' as PageId, label: t('common.settings'), icon: Settings },
  ];

  return (
    <aside
      className="w-[236px] flex-shrink-0 rtl:border-l ltr:border-r flex flex-col h-full select-none z-20"
      style={{ background: 'color-mix(in srgb, var(--bg-sidebar) 92%, transparent)', borderColor: 'var(--border-color)' }}
    >
      {/* Brand Header */}
      <div className="p-5 pt-6 flex items-center gap-3 border-b" style={{ borderColor: 'var(--border-color)' }}>
        <div className="w-10 h-10 rounded-[13px] overflow-hidden shadow-lg shadow-brand-500/15 border flex-shrink-0 flex items-center justify-center relative" style={{ background: 'rgba(73,166,139,0.12)', borderColor: 'rgba(73,166,139,0.32)' }}>
          {logoError ? (
            <BookOpen className="w-5 h-5 text-brand-600 dark:text-brand-400" />
          ) : (
            <img
              src={appLogo}
              alt="Quran Desktop"
              className="w-full h-full object-cover"
              onError={() => setLogoError(true)}
            />
          )}
        </div>
        <div>
          <h1 className="font-bold text-[15px] text-slate-800 dark:text-slate-100 tracking-wide flex items-center gap-1.5 font-cairo">
            {t('common.appTitle')}
            <span className="text-[9px] font-semibold tracking-wide px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20 font-sans">
              {t('common.free')}
            </span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t('common.appSubtitle')}</p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-medium text-slate-400 dark:text-slate-500 tracking-wide">
          {t('common.browseAndListen')}
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectPage(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-[13px] transition-all duration-200 group ${isActive
                ? 'bg-brand-500/12 dark:bg-brand-500/15 text-brand-600 dark:text-brand-400 border border-brand-500/25 font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/5'
                }`}
            >
              <Icon
                className={`w-[18px] h-[18px] transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200'
                  }`}
              />
              <span className="truncate">{item.label}</span>
              {isActive && (
                <div className="ms-auto w-1.5 h-1.5 rounded-full bg-brand-500 dark:bg-brand-400 shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Information Card */}
      <div
        className={`p-3.5 m-3 rounded-xl border transition-all duration-300 ${isOnline
          ? 'bg-gradient-to-b from-brand-50 to-slate-100/80 dark:from-brand-950/40 dark:to-dark-card border-brand-500/20'
          : 'bg-gradient-to-b from-rose-50 to-slate-100/80 dark:from-rose-950/30 dark:to-dark-card border-rose-500/30'
          }`}
      >
        <div className="flex items-center gap-2 mb-1.5">
          <span className="relative flex h-2 w-2 flex-shrink-0">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isOnline ? 'bg-emerald-400' : 'bg-rose-400'
                }`}
            />
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${isOnline ? 'bg-emerald-500' : 'bg-rose-500'
                }`}
            />
          </span>
          <span
            className={`text-xs font-semibold ${isOnline
              ? 'text-brand-700 dark:text-brand-300'
              : 'text-rose-600 dark:text-rose-400'
              }`}
          >
            {isOnline ? t('common.onlineWithMp3Quran') : t('common.offline')}
          </span>
        </div>
        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
          {isOnline
            ? t('common.onlineDesc')
            : t('common.offlineDesc')}
        </p>
      </div>
    </aside>
  );
};
