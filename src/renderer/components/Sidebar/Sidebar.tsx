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

    const checkConnection = async () => {
      if (!navigator.onLine) { setIsOnline(false); return; }
      try {
        const res = await fetch('https://mp3quran.net/api/v3/radios?language=ar', {
          method: 'GET', cache: 'no-store', signal: AbortSignal.timeout(5000),
        });
        setIsOnline(res.ok);
      } catch {
        if (!navigator.onLine) setIsOnline(false);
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
    { id: 'home'      as PageId, label: t('common.home'),      icon: Home },
    { id: 'surahs'    as PageId, label: t('common.surahs'),    icon: BookOpen },
    { id: 'reciters'  as PageId, label: t('common.reciters'),  icon: Mic2 },
    { id: 'radio'     as PageId, label: t('common.radios'),    icon: RadioIcon },
    { id: 'favorites' as PageId, label: t('common.favorites'), icon: Heart },
    { id: 'settings'  as PageId, label: t('common.settings'),  icon: Settings },
  ];

  return (
    <aside
      className="w-60 flex-shrink-0 flex flex-col h-full select-none z-20 relative"
      style={{
        background: 'var(--bg-sidebar)',
        borderInlineEnd: '1px solid var(--border-subtle)',
      }}
    >
      {/* Subtle top-right gold glow */}
      <div
        className="absolute top-0 inset-x-0 h-48 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 120% 50% at 50% 0%, rgba(245,158,11,0.08) 0%, transparent 70%)',
        }}
      />

      {/* ── Brand Header ── */}
      <div className="relative z-10 px-5 pt-6 pb-5">
        <div className="flex items-center gap-3">
          {/* Logo */}
          <div
            className="w-10 h-10 rounded-2xl flex-shrink-0 overflow-hidden flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #f59e0b22 0%, #0e111700 100%)',
              border: '1px solid rgba(245,158,11,0.3)',
              boxShadow: '0 0 16px rgba(245,158,11,0.2)',
            }}
          >
            {logoError ? (
              <BookOpen className="w-5 h-5" style={{ color: '#f59e0b' }} />
            ) : (
              <img
                src={appLogo}
                alt="Quran Desktop"
                className="w-full h-full object-cover"
                onError={() => setLogoError(true)}
              />
            )}
          </div>

          {/* Title */}
          <div>
            <h1
              className="font-bold text-base tracking-wide font-cairo flex items-center gap-1.5"
              style={{ color: 'var(--text-primary)' }}
            >
              {t('common.appTitle')}
              <span
                className="text-[9px] font-bold tracking-wider px-1.5 py-0.5 rounded-full font-sans"
                style={{
                  background: 'rgba(245,158,11,0.12)',
                  color: '#f59e0b',
                  border: '1px solid rgba(245,158,11,0.25)',
                }}
              >
                {t('common.free')}
              </span>
            </h1>
            <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {t('common.appSubtitle')}
            </p>
          </div>
        </div>
      </div>

      {/* ── Section label ── */}
      <div
        className="relative z-10 px-5 mb-2 text-[10px] font-semibold uppercase tracking-widest"
        style={{ color: 'var(--text-muted)' }}
      >
        {t('common.browseAndListen')}
      </div>

      {/* ── Navigation ── */}
      <nav className="relative z-10 flex-1 px-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectPage(item.id)}
              className="relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-all duration-200 group overflow-hidden"
              style={{
                background: isActive
                  ? 'rgba(245,158,11,0.1)'
                  : 'transparent',
                color: isActive
                  ? '#f59e0b'
                  : 'var(--text-secondary)',
                border: isActive
                  ? '1px solid rgba(245,158,11,0.2)'
                  : '1px solid transparent',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLButtonElement).style.background = 'rgba(245,158,11,0.05)';
                  (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-primary)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                  (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)';
                }
              }}
            >
              {/* Active left indicator */}
              {isActive && <span className="nav-active-indicator" />}

              <Icon
                className="w-4.5 h-4.5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110"
                style={{
                  color: isActive ? '#f59e0b' : undefined,
                  filter: isActive ? 'drop-shadow(0 0 6px rgba(245,158,11,0.6))' : undefined,
                }}
              />
              <span className="truncate font-semibold">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ── Network Status Card ── */}
      <div className="relative z-10 p-3 m-3 mt-auto">
        <div
          className="p-3 rounded-2xl transition-all duration-300"
          style={{
            background: isOnline
              ? 'rgba(16,185,129,0.06)'
              : 'rgba(239,68,68,0.06)',
            border: isOnline
              ? '1px solid rgba(16,185,129,0.2)'
              : '1px solid rgba(239,68,68,0.2)',
          }}
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="relative flex h-2 w-2 flex-shrink-0">
              <span
                className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                style={{ background: isOnline ? '#34d399' : '#f87171' }}
              />
              <span
                className="relative inline-flex rounded-full h-2 w-2"
                style={{ background: isOnline ? '#10b981' : '#ef4444' }}
              />
            </span>
            <span
              className="text-xs font-semibold"
              style={{ color: isOnline ? '#34d399' : '#f87171' }}
            >
              {isOnline ? t('common.onlineWithMp3Quran') : t('common.offline')}
            </span>
          </div>
          <p className="text-[10px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {isOnline ? t('common.onlineDesc') : t('common.offlineDesc')}
          </p>
        </div>
      </div>
    </aside>
  );
};
