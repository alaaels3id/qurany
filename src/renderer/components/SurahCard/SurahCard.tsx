import React from 'react';
import { Play, Pause, Heart, User } from 'lucide-react';
import type { Surah } from '@/shared/types';
import { useFavoritesStore } from '@/renderer/store/useFavoritesStore';
import { usePlayerStore } from '@/renderer/store/usePlayerStore';
import { useTranslation } from '@/renderer/i18n';

interface SurahCardProps {
  surah: Surah;
  onPlayDirect: (surah: Surah) => void;
  onOpenReciterPicker?: (surah: Surah) => void;
  layout?: 'grid' | 'list';
}

export const SurahCard: React.FC<SurahCardProps> = ({
  surah,
  onPlayDirect,
  onOpenReciterPicker,
  layout = 'grid',
}) => {
  const { t, isRTL } = useTranslation();
  const { isFavoriteSurah, toggleFavoriteSurah } = useFavoritesStore();
  const { currentTrack, isPlaying, togglePlay } = usePlayerStore();

  const isFavorite      = isFavoriteSurah(surah.id);
  const isCurrentSurah  = currentTrack?.type === 'surah' && currentTrack.surahId === surah.id;
  const isMakki         = surah.makkia === 1;
  const displayName     = isRTL ? surah.name : (surah.name_en || (surah as any).englishName || surah.name);
  const secondaryName   = isRTL ? (surah.name_en || (surah as any).englishName || '') : surah.name;

  const handlePlay = () => {
    if (isCurrentSurah) togglePlay();
    else onPlayDirect(surah);
  };

  /* ── Shared: gold number badge ── */
  const NumberBadge = ({ size = 'md' }: { size?: 'sm' | 'md' }) => (
    <span
      className={`flex-shrink-0 rounded-xl flex items-center justify-center font-bold transition-all ${size === 'sm' ? 'w-8 h-8 text-sm' : 'w-10 h-10 text-base'}`}
      style={{
        background: isCurrentSurah ? '#f59e0b' : 'rgba(245,158,11,0.08)',
        color: isCurrentSurah ? '#0a0600' : '#f59e0b',
        border: isCurrentSurah ? '1px solid #f59e0b' : '1px solid rgba(245,158,11,0.2)',
        boxShadow: isCurrentSurah ? '0 0 12px rgba(245,158,11,0.4)' : undefined,
        fontFamily: '"Amiri", serif',
      }}
    >
      {surah.id}
    </span>
  );

  /* ── Shared: origin badge ── */
  const OriginBadge = () => (
    <span
      className="text-[10px] px-2 py-0.5 rounded-full font-medium"
      style={{
        background: isMakki ? 'rgba(245,158,11,0.1)' : 'rgba(16,185,129,0.1)',
        color: isMakki ? '#f59e0b' : '#34d399',
        border: isMakki ? '1px solid rgba(245,158,11,0.2)' : '1px solid rgba(16,185,129,0.2)',
      }}
    >
      {isMakki ? t('common.makki') : t('common.madani')}
    </span>
  );

  /* ── Shared: play button ── */
  const PlayBtn = ({ small = false }: { small?: boolean }) => (
    <button
      onClick={handlePlay}
      className={`rounded-xl flex items-center justify-center transition-all active:scale-95 ${small ? 'w-8 h-8' : 'w-10 h-10'}`}
      style={{
        background: isCurrentSurah && isPlaying ? '#f59e0b' : 'rgba(245,158,11,0.08)',
        color: isCurrentSurah && isPlaying ? '#0a0600' : '#f59e0b',
        border: '1px solid rgba(245,158,11,0.2)',
        boxShadow: isCurrentSurah && isPlaying ? '0 0 12px rgba(245,158,11,0.4)' : undefined,
      }}
      onMouseEnter={(e) => {
        if (!(isCurrentSurah && isPlaying)) {
          (e.currentTarget as HTMLButtonElement).style.background = 'rgba(245,158,11,0.18)';
          (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 10px rgba(245,158,11,0.3)';
        }
      }}
      onMouseLeave={(e) => {
        if (!(isCurrentSurah && isPlaying)) {
          (e.currentTarget as HTMLButtonElement).style.background = 'rgba(245,158,11,0.08)';
          (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none';
        }
      }}
      title={isCurrentSurah && isPlaying ? t('common.pause') : t('common.play')}
    >
      {isCurrentSurah && isPlaying ? (
        <Pause className="w-4 h-4" style={{ fill: '#0a0600' }} />
      ) : (
        <Play className="w-4 h-4 rtl:mr-0.5 ltr:ml-0.5" style={{ fill: '#f59e0b' }} />
      )}
    </button>
  );

  /* ════════════════════ LIST LAYOUT ════════════════════ */
  if (layout === 'list') {
    return (
      <div
        className="gold-card flex items-center justify-between p-4 rounded-2xl transition-all duration-200"
        style={{
          background: isCurrentSurah ? 'rgba(245,158,11,0.08)' : 'rgba(255,255,255,0.03)',
          border: isCurrentSurah
            ? '1px solid rgba(245,158,11,0.3)'
            : '1px solid rgba(255,255,255,0.06)',
        }}
        onMouseEnter={(e) => {
          if (!isCurrentSurah) {
            (e.currentTarget as HTMLDivElement).style.background = 'rgba(245,158,11,0.05)';
            (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(245,158,11,0.15)';
          }
        }}
        onMouseLeave={(e) => {
          if (!isCurrentSurah) {
            (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.03)';
            (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.06)';
          }
        }}
      >
        <div className="flex items-center gap-4">
          <NumberBadge size="md" />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm font-cairo" style={{ color: 'var(--text-primary)' }}>
                {t('common.surah')} {displayName}
              </h3>
              <OriginBadge />
            </div>
            <div className="text-xs flex items-center gap-2 mt-0.5" style={{ color: 'var(--text-muted)' }}>
              <span>{surah.ayah_count || '—'} {t('common.ayah')}</span>
              {surah.start_page && (
                <>
                  <span>•</span>
                  <span>{t('common.page')} {surah.start_page}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onOpenReciterPicker && (
            <button
              onClick={() => onOpenReciterPicker(surah)}
              className="p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all"
              style={{
                background: 'rgba(245,158,11,0.07)',
                color: 'var(--text-secondary)',
                border: '1px solid rgba(245,158,11,0.15)',
              }}
              title={t('common.chooseReciterAndMoshaf')}
            >
              <User className="w-3.5 h-3.5" style={{ color: '#f59e0b' }} />
              <span>{t('common.chooseReciter')}</span>
            </button>
          )}

          <button
            onClick={() => toggleFavoriteSurah(surah.id)}
            className="p-2 rounded-xl transition-all"
            style={{ color: isFavorite ? '#f87171' : 'var(--text-muted)' }}
            title={isFavorite ? t('common.removeFromFavorites') : t('common.addToFavorites')}
          >
            <Heart className="w-4 h-4" style={{ fill: isFavorite ? '#f87171' : 'none' }} />
          </button>

          <PlayBtn />
        </div>
      </div>
    );
  }

  /* ════════════════════ GRID LAYOUT ════════════════════ */
  return (
    <div
      className="gold-card p-5 rounded-2xl transition-all duration-300 relative group flex flex-col justify-between hover:-translate-y-1"
      style={{
        background: isCurrentSurah
          ? 'rgba(245,158,11,0.1)'
          : 'rgba(255,255,255,0.03)',
        border: isCurrentSurah
          ? '1px solid rgba(245,158,11,0.35)'
          : '1px solid rgba(255,255,255,0.06)',
        boxShadow: isCurrentSurah ? '0 0 20px rgba(245,158,11,0.12)' : undefined,
      }}
      onMouseEnter={(e) => {
        if (!isCurrentSurah) {
          (e.currentTarget as HTMLDivElement).style.background = 'rgba(245,158,11,0.05)';
          (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(245,158,11,0.2)';
        }
      }}
      onMouseLeave={(e) => {
        if (!isCurrentSurah) {
          (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.03)';
          (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.06)';
        }
      }}
    >
      {/* Top: number + favorite + origin */}
      <div className="flex items-center justify-between mb-4">
        <NumberBadge />
        <div className="flex items-center gap-1.5">
          <OriginBadge />
          <button
            onClick={() => toggleFavoriteSurah(surah.id)}
            className="p-1.5 rounded-lg transition-all"
            style={{ color: isFavorite ? '#f87171' : 'var(--text-muted)' }}
          >
            <Heart className="w-3.5 h-3.5" style={{ fill: isFavorite ? '#f87171' : 'none' }} />
          </button>
        </div>
      </div>

      {/* Name */}
      <div className="mb-4">
        <h3
          className="font-bold text-lg font-cairo transition-colors"
          style={{ color: isCurrentSurah ? '#f59e0b' : 'var(--text-primary)' }}
        >
          {t('common.surah')} {displayName}
        </h3>
        {secondaryName && (
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {secondaryName}
          </p>
        )}
      </div>

      {/* Footer */}
      <div
        className="pt-3 flex items-center justify-between"
        style={{ borderTop: '1px solid rgba(245,158,11,0.08)' }}
      >
        <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
          <div>{surah.ayah_count || '—'} {t('common.ayah')}</div>
          {surah.start_page && (
            <div>{t('common.page')} {surah.start_page}</div>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {onOpenReciterPicker && (
            <button
              onClick={() => onOpenReciterPicker(surah)}
              className="p-2 rounded-xl transition-all"
              style={{
                background: 'rgba(245,158,11,0.07)',
                color: 'var(--text-secondary)',
                border: '1px solid rgba(245,158,11,0.12)',
              }}
              title={t('common.chooseReciterAndMoshaf')}
            >
              <User className="w-3.5 h-3.5" />
            </button>
          )}
          <PlayBtn small />
        </div>
      </div>
    </div>
  );
};
