import React, { useState } from 'react';
import {
  Play, Pause, Clock, Flame, ChevronLeft,
  Mic2, Radio as RadioIcon, BookOpen, List, LayoutGrid,
} from 'lucide-react';
import type { Surah, Reciter, Radio, RecentRead } from '@/shared/types';
import { useHistoryStore } from '@/renderer/store/useHistoryStore';
import { usePlayerStore } from '@/renderer/store/usePlayerStore';
import { AudioUrlBuilder } from '@/renderer/services/mp3quran/urlBuilder';
import { SurahCard } from '@/renderer/components/SurahCard/SurahCard';
import { ReciterCard } from '@/renderer/components/ReciterCard/ReciterCard';
import { RadioCard } from '@/renderer/components/RadioCard/RadioCard';
import { useTranslation } from '@/renderer/i18n';
import type { PageId } from '@/renderer/components/Sidebar/Sidebar';

interface HomeProps {
  surahs: Surah[];
  reciters: Reciter[];
  radios: Radio[];
  recentReads: RecentRead[];
  onNavigate: (page: PageId) => void;
  onSelectReciter: (reciter: Reciter) => void;
  onPlaySurahDirect: (surah: Surah) => void;
}

export const Home: React.FC<HomeProps> = ({
  surahs,
  reciters,
  radios,
  onNavigate,
  onSelectReciter,
  onPlaySurahDirect,
}) => {
  const { t, isRTL } = useTranslation();
  const [layout, setLayout] = useState<'grid' | 'list'>('list');
  const { lastPlayed } = useHistoryStore();
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayerStore();

  const isResumingCurrent =
    lastPlayed &&
    currentTrack?.type === 'surah' &&
    currentTrack.surahId === lastPlayed.surahId &&
    currentTrack.reciterId === lastPlayed.reciterId;

  const handleResumeLastPlayed = () => {
    if (!lastPlayed) return;
    if (isResumingCurrent) { togglePlay(); return; }
    const audioUrl = AudioUrlBuilder.buildSurahUrl(lastPlayed.server, lastPlayed.surahId);
    playTrack(
      {
        type: 'surah',
        surahId: lastPlayed.surahId, surahName: lastPlayed.surahName,
        reciterId: lastPlayed.reciterId, reciterName: lastPlayed.reciterName,
        moshafId: lastPlayed.moshafId, moshafName: lastPlayed.moshafName,
        server: lastPlayed.server, audioUrl,
      },
      undefined,
      lastPlayed.positionSeconds || 0
    );
  };

  const quickSurahs      = surahs.filter((s) => [1, 18, 36, 55, 67, 112].includes(s.id));
  const featuredReciters = reciters.slice(0, 4);
  const featuredRadios   = radios.slice(0, 3);
  const chevronClass     = `w-4 h-4 transition-transform ${isRTL ? '' : 'rotate-180'}`;

  /* ── shared section header ── */
  const SectionHeader = ({
    icon: Icon,
    iconColor,
    title,
    onViewAll,
    viewAllLabel,
  }: {
    icon: React.ElementType;
    iconColor: string;
    title: string;
    onViewAll: () => void;
    viewAllLabel: string;
  }) => (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Icon className="w-4.5 h-4.5" style={{ color: iconColor }} />
        <h3 className="font-bold text-base font-cairo" style={{ color: 'var(--text-primary)' }}>
          {title}
        </h3>
      </div>
      <button
        onClick={onViewAll}
        className="text-xs font-semibold flex items-center gap-1 transition-colors"
        style={{ color: '#f59e0b' }}
        onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.color = '#fbbf24')}
        onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.color = '#f59e0b')}
      >
        <span>{viewAllLabel}</span>
        <ChevronLeft className={chevronClass} />
      </button>
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in">

      {/* ══════════════════════════════════════════
          HERO SECTION
          ══════════════════════════════════════════ */}
      {lastPlayed ? (
        /* Continue Listening card */
        <div
          className="relative overflow-hidden rounded-3xl p-7"
          style={{
            background: 'linear-gradient(135deg, rgba(245,158,11,0.12) 0%, rgba(14,17,23,0.9) 60%, rgba(8,10,14,0.95) 100%)',
            border: '1px solid rgba(245,158,11,0.2)',
            boxShadow: '0 0 60px rgba(245,158,11,0.06), inset 0 1px 0 rgba(245,158,11,0.1)',
          }}
        >
          {/* Background glow orb */}
          <div
            className="absolute -top-16 -start-16 w-64 h-64 rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.15) 0%, transparent 70%)' }}
          />

          {/* Arabic numeral decoration */}
          <div
            className="absolute end-8 top-1/2 -translate-y-1/2 quran-font font-bold text-9xl pointer-events-none select-none"
            style={{ color: 'rgba(245,158,11,0.07)', lineHeight: 1 }}
          >
            {lastPlayed.surahId}
          </div>

          <div className="relative z-10 flex items-center justify-between">
            <div className="space-y-3 max-w-lg">
              {/* Badge */}
              <div
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold"
                style={{
                  background: 'rgba(245,158,11,0.12)',
                  border: '1px solid rgba(245,158,11,0.25)',
                  color: '#f59e0b',
                }}
              >
                <Clock className="w-3.5 h-3.5" />
                {t('home.continueListening')}
              </div>

              {/* Title */}
              <div>
                <h2 className="text-2xl font-bold font-cairo" style={{ color: 'var(--text-primary)' }}>
                  {t('home.surahTitle', { name: lastPlayed.surahName })}
                </h2>
                <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                  {t('home.reciterWithMoshaf', {
                    reciter: lastPlayed.reciterName,
                    moshaf: lastPlayed.moshafName,
                  })}
                </p>
              </div>

              {/* Progress bar */}
              {lastPlayed.durationSeconds > 0 && (
                <div className="w-64 space-y-1.5">
                  <div className="h-1 w-full rounded-full overflow-hidden" style={{ background: 'rgba(245,158,11,0.1)' }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(100, (lastPlayed.positionSeconds / lastPlayed.durationSeconds) * 100)}%`,
                        background: 'linear-gradient(to end, #d97706, #fbbf24)',
                        boxShadow: '0 0 8px rgba(245,158,11,0.5)',
                      }}
                    />
                  </div>
                  <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                    {t('home.remainingMinutes', {
                      minutes: Math.max(0, Math.floor((lastPlayed.durationSeconds - lastPlayed.positionSeconds) / 60)),
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Play button */}
            <button
              onClick={handleResumeLastPlayed}
              className="btn-gold w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0"
              title={isResumingCurrent && isPlaying ? t('home.pausePlayback') : t('home.resumePlayback')}
            >
              {isResumingCurrent && isPlaying ? (
                <Pause className="w-7 h-7" style={{ fill: '#0a0600' }} />
              ) : (
                <Play className="w-7 h-7 rtl:mr-1 ltr:ml-1" style={{ fill: '#0a0600' }} />
              )}
            </button>
          </div>
        </div>
      ) : (
        /* Welcome / Bismillah card */
        <div
          className="relative overflow-hidden rounded-3xl p-7"
          style={{
            background: 'linear-gradient(135deg, rgba(245,158,11,0.1) 0%, rgba(14,17,23,0.85) 100%)',
            border: '1px solid rgba(245,158,11,0.18)',
            boxShadow: 'inset 0 1px 0 rgba(245,158,11,0.08)',
          }}
        >
          {/* Decorative Arabic calligraphy */}
          <div
            className="absolute end-6 top-1/2 -translate-y-1/2 quran-font font-bold text-8xl pointer-events-none select-none"
            style={{ color: 'rgba(245,158,11,0.08)' }}
          >
            ﷽
          </div>

          <div className="relative z-10 flex items-center justify-between">
            <div className="space-y-2">
              <span className="text-xs font-semibold" style={{ color: '#f59e0b' }}>
                {t('home.bismillah')}
              </span>
              <h2 className="text-2xl font-bold font-cairo" style={{ color: 'var(--text-primary)' }}>
                {t('home.heroAyah')}
              </h2>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {t('home.heroDesc')}
              </p>
            </div>

            <button
              onClick={() => onNavigate('surahs')}
              className="btn-gold flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold flex-shrink-0"
            >
              <BookOpen className="w-4 h-4" />
              {t('home.browseSurahs')}
            </button>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          FEATURED SURAHS
          ══════════════════════════════════════════ */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SectionHeader
            icon={Flame}
            iconColor="#f59e0b"
            title={t('home.featuredSurahs')}
            onViewAll={() => onNavigate('surahs')}
            viewAllLabel={t('home.viewAllSurahs')}
          />

          {/* Layout toggle */}
          <div
            className="flex items-center gap-0.5 p-1 rounded-xl"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-subtle)' }}
          >
            <button
              onClick={() => setLayout('list')}
              className="p-1.5 rounded-lg transition-all"
              style={{
                background: layout === 'list' ? '#f59e0b' : 'transparent',
                color: layout === 'list' ? '#0a0600' : 'var(--text-muted)',
              }}
              title={t('home.listView')}
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setLayout('grid')}
              className="p-1.5 rounded-lg transition-all"
              style={{
                background: layout === 'grid' ? '#f59e0b' : 'transparent',
                color: layout === 'grid' ? '#0a0600' : 'var(--text-muted)',
              }}
              title={t('home.gridView')}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className={layout === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3' : 'space-y-2'}>
          {quickSurahs.map((surah) => (
            <SurahCard key={surah.id} surah={surah} layout={layout} onPlayDirect={onPlaySurahDirect} />
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FEATURED RECITERS
          ══════════════════════════════════════════ */}
      {featuredReciters.length > 0 && (
        <section className="space-y-4">
          <SectionHeader
            icon={Mic2}
            iconColor="#f59e0b"
            title={t('home.featuredReciters')}
            onViewAll={() => onNavigate('reciters')}
            viewAllLabel={t('home.allRecitersAndMoshafs')}
          />
          <div className={layout === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3' : 'space-y-2'}>
            {featuredReciters.map((reciter) => (
              <ReciterCard key={reciter.id} reciter={reciter} layout={layout} onSelectReciter={onSelectReciter} />
            ))}
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════
          LIVE RADIOS
          ══════════════════════════════════════════ */}
      {featuredRadios.length > 0 && (
        <section className="space-y-4">
          <SectionHeader
            icon={RadioIcon}
            iconColor="#10b981"
            title={t('home.liveRadios')}
            onViewAll={() => onNavigate('radio')}
            viewAllLabel={t('home.allRadios')}
          />
          <div className={layout === 'grid' ? 'grid grid-cols-1 md:grid-cols-3 gap-3' : 'space-y-2'}>
            {featuredRadios.map((radio) => (
              <RadioCard key={radio.id} radio={radio} layout={layout} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
