import React, { useState, useEffect } from 'react';
import { Search, Sun, Moon, Maximize2, Minimize2, X } from 'lucide-react';
import { useSettingsStore } from '@/renderer/store/useSettingsStore';
import { useTranslation } from '@/renderer/i18n';
import type { PageId } from '../Sidebar/Sidebar';

interface HeaderProps {
  currentPage: PageId;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  searchQuery,
  onSearchChange,
}) => {
  const { theme, setTheme } = useSettingsStore();
  const { t } = useTranslation();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const handleToggleTheme = () => {
    if (theme === 'dark') setTheme('light');
    else setTheme('dark');
  };

  const handleToggleFullscreen = async () => {
    if (window.electronAPI?.app?.toggleFullscreen) {
      try {
        const isFS = await window.electronAPI.app.toggleFullscreen();
        setIsFullscreen(isFS);
        return;
      } catch (e) {
        console.error('Electron fullscreen error:', e);
      }
    }
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  return (
    <header
      className="h-16 px-6 flex items-center justify-between sticky top-0 z-10 select-none"
      style={{
        background: 'rgba(8,10,14,0.7)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border-subtle)',
      }}
    >
      {/* ── Page Title ── */}
      <div className="min-w-0">
        <h2
          className="text-base font-bold font-cairo leading-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          {searchQuery.trim() ? t('common.searchResults') : t(`header.titles.${currentPage}`)}
        </h2>
        <p className="text-[11px] mt-0.5 leading-none" style={{ color: 'var(--text-muted)' }}>
          {searchQuery.trim()
            ? t('header.descriptions.searchResults')
            : t(`header.descriptions.${currentPage}`)}
        </p>
      </div>

      {/* ── Search Bar (center) ── */}
      {currentPage !== 'settings' && (
        <div className="flex-1 flex justify-center px-8 max-w-lg mx-auto">
          <div
            className="relative w-full transition-all duration-200"
            style={{ maxWidth: searchFocused ? '420px' : '320px' }}
          >
            {/* Search icon */}
            <Search
              className="w-3.5 h-3.5 absolute rtl:right-3.5 ltr:left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors"
              style={{ color: searchFocused ? '#f59e0b' : 'var(--text-muted)' }}
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder={t('common.searchPlaceholder')}
              className="w-full rtl:pl-8 rtl:pr-10 ltr:pr-8 ltr:pl-10 py-2 rounded-xl text-sm transition-all duration-200 focus:outline-none"
              style={{
                background: searchFocused
                  ? 'rgba(245,158,11,0.07)'
                  : 'rgba(255,255,255,0.04)',
                border: searchFocused
                  ? '1px solid rgba(245,158,11,0.35)'
                  : '1px solid rgba(255,255,255,0.07)',
                color: 'var(--text-primary)',
                boxShadow: searchFocused
                  ? '0 0 0 3px rgba(245,158,11,0.08)'
                  : 'none',
              }}
            />

            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute rtl:left-3 ltr:right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full transition-all"
                style={{
                  color: 'var(--text-muted)',
                  background: 'rgba(255,255,255,0.06)',
                }}
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── Right Actions ── */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        {/* Theme toggle */}
        <button
          onClick={handleToggleTheme}
          title={t('header.toggleTheme')}
          className="p-2 rounded-xl transition-all"
          style={{ color: 'var(--text-secondary)' }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = 'rgba(245,158,11,0.08)';
            (e.currentTarget as HTMLButtonElement).style.color = '#f59e0b';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
            (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)';
          }}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4" style={{ color: '#fbbf24' }} />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </button>

        {/* Fullscreen toggle */}
        <button
          onClick={handleToggleFullscreen}
          title={isFullscreen ? t('header.exitFullscreen') : t('header.toggleFullscreen')}
          className="p-2 rounded-xl transition-all"
          style={{ color: 'var(--text-secondary)' }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = 'rgba(245,158,11,0.08)';
            (e.currentTarget as HTMLButtonElement).style.color = '#f59e0b';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
            (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)';
          }}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
