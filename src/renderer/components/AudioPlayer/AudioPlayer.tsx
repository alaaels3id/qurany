import React, { useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Repeat,
  Repeat1,
  ListMusic,
  Heart,
  Radio as RadioIcon,
  Sparkles,
  Gauge,
  ChevronUp,
  ChevronDown,
  X,
} from 'lucide-react';
import { usePlayerStore } from '@/renderer/store/usePlayerStore';
import { useFavoritesStore } from '@/renderer/store/useFavoritesStore';
import { useTranslation } from '@/renderer/i18n';

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const hours = Math.floor(mins / 60);
  if (hours > 0) {
    const remMins = mins % 60;
    return `${hours}:${remMins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/* ── SOUNDWAVE BARS ── */
const SoundwaveBars: React.FC<{ playing: boolean }> = ({ playing }) => (
  <div className="flex items-center gap-0.5 h-5">
    {[0, 0.2, 0.4, 0.15, 0.35].map((delay, i) => (
      <span
        key={i}
        className="soundwave-bar"
        style={{
          animationPlayState: playing ? 'running' : 'paused',
          animationDelay: `${delay}s`,
          height: playing ? undefined : '5px',
        }}
      />
    ))}
  </div>
);

/* ══════════════════════════════════════════════════════════
   MAIN AUDIO PLAYER
   ══════════════════════════════════════════════════════════ */
export const AudioPlayer: React.FC = () => {
  const { t, isRTL } = useTranslation();
  const {
    currentTrack, isPlaying, isLoading, progress, duration,
    volume, isMuted, playbackRate, repeatMode, autoNext, queue, queueIndex,
    togglePlay, seek, nextTrack, prevTrack, setVolume, toggleMute,
    setPlaybackRate, setRepeatMode, toggleAutoNext, playTrack,
  } = usePlayerStore();

  const { isFavoriteSurah, toggleFavoriteSurah, isFavoriteRadio, toggleFavoriteRadio } =
    useFavoritesStore();

  const [expanded, setExpanded]       = useState(false);
  const [showQueue, setShowQueue]     = useState(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);

  /* ── Empty state ── */
  if (!currentTrack) {
    return (
      <div
        className="h-20 glass-player flex items-center px-8 gap-4 select-none"
        style={{ color: 'var(--text-secondary)' }}
      >
        <div
          className="w-10 h-10 rounded-2xl flex items-center justify-center"
          style={{ background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.15)' }}
        >
          <Sparkles className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
        </div>
        <div>
          <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            {t('audioPlayer.idleTitle')}
          </div>
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {t('audioPlayer.idleDesc')}
          </div>
        </div>
      </div>
    );
  }

  const isRadio = currentTrack.type === 'radio';
  const isFavorite = isRadio
    ? currentTrack.radioId ? isFavoriteRadio(currentTrack.radioId) : false
    : currentTrack.surahId ? isFavoriteSurah(currentTrack.surahId) : false;

  const handleFavoriteToggle = () => {
    if (isRadio && currentTrack.radioId) toggleFavoriteRadio(currentTrack.radioId);
    else if (currentTrack.surahId) toggleFavoriteSurah(currentTrack.surahId);
  };

  const cycleRepeatMode = () => {
    if (repeatMode === 'off') setRepeatMode('all');
    else if (repeatMode === 'all') setRepeatMode('one');
    else setRepeatMode('off');
  };

  const speedOptions = [0.5, 0.75, 1, 1.25, 1.5, 2];
  const progressPct = duration > 0 ? (progress / duration) * 100 : 0;

  /* ══════════════════════════════════════════════
     EXPANDED PLAYER (Full-screen overlay)
     ══════════════════════════════════════════════ */
  if (expanded) {
    return (
      <div
        className="absolute inset-0 z-50 flex flex-col items-center justify-center expanded-player animate-fade-in"
        style={{ animationDuration: '0.25s' }}
      >
        {/* Ambient glow behind artwork */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse 60% 50% at 50% 60%, rgba(245,158,11,0.12) 0%, transparent 70%)',
          }}
        />

        {/* Close expanded */}
        <button
          onClick={() => setExpanded(false)}
          className="absolute top-6 end-6 p-2 rounded-full transition-all"
          style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', color: '#f59e0b' }}
        >
          <ChevronDown className="w-5 h-5" />
        </button>

        {/* Artwork */}
        <div className="relative mb-8">
          <div
            className="w-52 h-52 rounded-3xl flex items-center justify-center relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, rgba(245,158,11,0.2) 0%, rgba(8,10,14,0.8) 100%)',
              border: '2px solid rgba(245,158,11,0.3)',
              boxShadow: '0 0 60px rgba(245,158,11,0.25), 0 0 120px rgba(245,158,11,0.1)',
            }}
          >
            {isRadio ? (
              <RadioIcon className="w-20 h-20" style={{ color: '#f59e0b' }} />
            ) : (
              <span className="quran-font font-bold text-8xl" style={{ color: '#f59e0b' }}>
                {currentTrack.surahId || 'ق'}
              </span>
            )}
            {isPlaying && (
              <div className="absolute inset-0 flex items-end justify-center pb-5 gap-1 bg-black/20">
                <SoundwaveBars playing={isPlaying} />
              </div>
            )}
          </div>
        </div>

        {/* Track info */}
        <div className="text-center mb-8 px-12 max-w-md">
          <div className="flex items-center justify-center gap-2 mb-1">
            <h2 className="text-2xl font-bold font-cairo" style={{ color: 'var(--text-primary)' }}>
              {isRadio ? currentTrack.radioName : `${t('common.surah')} ${currentTrack.surahName || ''}`}
            </h2>
            <button onClick={handleFavoriteToggle}>
              <Heart
                className="w-5 h-5 transition-all"
                style={{
                  color: isFavorite ? '#f87171' : 'var(--text-muted)',
                  fill: isFavorite ? '#f87171' : 'none',
                }}
              />
            </button>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {isRadio ? (
              <span style={{ color: '#34d399' }}>● {t('audioPlayer.liveBroadcast')}</span>
            ) : (
              <>{currentTrack.reciterName} {currentTrack.moshafName && `• ${currentTrack.moshafName}`}</>
            )}
          </p>
        </div>

        {/* Progress bar (expanded) */}
        {!isRadio && (
          <div className="w-full max-w-sm px-8 mb-6">
            <div className="relative h-1.5 rounded-full mb-2" style={{ background: 'rgba(245,158,11,0.12)' }}>
              <div
                className="absolute inset-y-0 start-0 rounded-full"
                style={{
                  width: `${progressPct}%`,
                  background: 'linear-gradient(to end, #f59e0b, #fbbf24)',
                  boxShadow: '0 0 8px rgba(245,158,11,0.6)',
                }}
              />
              <input
                type="range" min={0} max={duration || 100} value={progress}
                onChange={(e) => seek(Number(e.target.value))}
                className="absolute inset-0 w-full opacity-0 cursor-pointer"
                style={{ height: '100%' }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>
              <span>{formatTime(progress)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        )}

        {/* Controls (expanded) */}
        <div className="flex items-center gap-6 mb-8">
          {!isRadio && (
            <button
              onClick={cycleRepeatMode}
              className="p-2 rounded-xl transition-all"
              style={{ color: repeatMode !== 'off' ? '#f59e0b' : 'var(--text-muted)' }}
            >
              {repeatMode === 'one' ? <Repeat1 className="w-5 h-5" /> : <Repeat className="w-5 h-5" />}
            </button>
          )}

          <button
            onClick={isRTL ? prevTrack : nextTrack}
            disabled={isRadio || queue.length === 0}
            className="p-2 rounded-xl transition-all disabled:opacity-30"
            style={{ color: 'var(--text-primary)' }}
          >
            <SkipForward className="w-6 h-6" />
          </button>

          {/* Big play button */}
          <button
            onClick={togglePlay}
            disabled={isLoading}
            className="btn-gold w-16 h-16 rounded-full flex items-center justify-center"
          >
            {isLoading ? (
              <div className="w-6 h-6 border-2 border-black/30 border-t-black rounded-full animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-6 h-6" style={{ fill: '#0a0600' }} />
            ) : (
              <Play className="w-6 h-6 rtl:mr-0.5 ltr:ml-0.5" style={{ fill: '#0a0600' }} />
            )}
          </button>

          <button
            onClick={isRTL ? nextTrack : prevTrack}
            disabled={isRadio || queue.length === 0}
            className="p-2 rounded-xl transition-all disabled:opacity-30"
            style={{ color: 'var(--text-primary)' }}
          >
            <SkipBack className="w-6 h-6" />
          </button>

          {!isRadio && (
            <button
              onClick={toggleAutoNext}
              className="p-2 rounded-xl text-xs font-bold transition-all"
              style={{
                color: autoNext ? '#f59e0b' : 'var(--text-muted)',
                background: autoNext ? 'rgba(245,158,11,0.1)' : 'transparent',
                border: autoNext ? '1px solid rgba(245,158,11,0.25)' : '1px solid transparent',
              }}
            >
              AUTO
            </button>
          )}
        </div>

        {/* Volume (expanded) */}
        <div className="flex items-center gap-3">
          <button onClick={toggleMute} style={{ color: isMuted ? '#f87171' : 'var(--text-secondary)' }}>
            {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <input type="range" min={0} max={1} step={0.01}
            value={isMuted ? 0 : volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-28"
          />
        </div>
      </div>
    );
  }

  /* ══════════════════════════════════════════════
     MINI PLAYER BAR
     ══════════════════════════════════════════════ */
  return (
    <>
      <div className="glass-player h-20 flex items-center px-6 z-30 relative select-none gap-4">

        {/* ── Track Artwork + Info ── */}
        <div className="flex items-center gap-3 min-w-0 w-1/4 flex-shrink-0">
          {/* Artwork */}
          <button
            onClick={() => setExpanded(true)}
            className="group relative w-12 h-12 rounded-2xl flex-shrink-0 flex items-center justify-center overflow-hidden transition-transform hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, rgba(245,158,11,0.25) 0%, rgba(8,10,14,0.6) 100%)',
              border: '1px solid rgba(245,158,11,0.3)',
              boxShadow: isPlaying ? '0 0 16px rgba(245,158,11,0.3)' : undefined,
            }}
            title="Expand player"
          >
            {isRadio ? (
              <RadioIcon className="w-6 h-6" style={{ color: '#f59e0b' }} />
            ) : (
              <span className="quran-font font-bold text-xl" style={{ color: '#f59e0b' }}>
                {currentTrack.surahId || 'ق'}
              </span>
            )}
            {/* Soundwave overlay when playing */}
            {isPlaying && (
              <div className="absolute inset-0 flex items-end justify-center pb-1.5 gap-0.5 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                <SoundwaveBars playing={isPlaying} />
              </div>
            )}
            {/* Static soundwave when not hovered */}
            {isPlaying && (
              <div className="absolute bottom-1.5 inset-x-0 flex justify-center gap-0.5 group-hover:opacity-0 transition-opacity">
                <SoundwaveBars playing={isPlaying} />
              </div>
            )}
          </button>

          {/* Info */}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h4 className="text-sm font-bold font-cairo truncate" style={{ color: 'var(--text-primary)' }}>
                {isRadio ? currentTrack.radioName : `${t('common.surah')} ${currentTrack.surahName || ''}`}
              </h4>
              <button onClick={handleFavoriteToggle} className="flex-shrink-0">
                <Heart
                  className="w-3.5 h-3.5 transition-all"
                  style={{
                    color: isFavorite ? '#f87171' : 'var(--text-muted)',
                    fill: isFavorite ? '#f87171' : 'none',
                  }}
                />
              </button>
            </div>
            <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
              {isRadio ? (
                <span style={{ color: '#34d399' }}>● {t('audioPlayer.liveBroadcast')}</span>
              ) : (
                <>{currentTrack.reciterName}</>
              )}
            </p>
          </div>
        </div>

        {/* ── Progress + Controls (center) ── */}
        <div className="flex-1 flex flex-col items-center justify-center gap-1.5 max-w-lg px-4">
          {/* Controls row */}
          <div className="flex items-center gap-4">
            {/* Repeat */}
            {!isRadio && (
              <button
                onClick={cycleRepeatMode}
                className="p-1.5 rounded-lg transition-all"
                style={{ color: repeatMode !== 'off' ? '#f59e0b' : 'var(--text-muted)' }}
              >
                {repeatMode === 'one' ? <Repeat1 className="w-4 h-4" /> : <Repeat className="w-4 h-4" />}
              </button>
            )}

            <button
              onClick={isRTL ? prevTrack : nextTrack}
              disabled={isRadio || queue.length === 0}
              className="p-1.5 rounded-lg transition-all disabled:opacity-30 active:scale-95"
              style={{ color: 'var(--text-primary)' }}
            >
              <SkipForward className="w-5 h-5" />
            </button>

            {/* Play/Pause */}
            <button
              onClick={togglePlay}
              disabled={isLoading}
              className="btn-gold w-10 h-10 rounded-full flex items-center justify-center"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-4 h-4" style={{ fill: '#0a0600' }} />
              ) : (
                <Play className="w-4 h-4 rtl:mr-0.5 ltr:ml-0.5" style={{ fill: '#0a0600' }} />
              )}
            </button>

            <button
              onClick={isRTL ? nextTrack : prevTrack}
              disabled={isRadio || queue.length === 0}
              className="p-1.5 rounded-lg transition-all disabled:opacity-30 active:scale-95"
              style={{ color: 'var(--text-primary)' }}
            >
              <SkipBack className="w-5 h-5" />
            </button>

            {/* Auto next */}
            {!isRadio && (
              <button
                onClick={toggleAutoNext}
                className="text-[10px] font-bold px-2 py-1 rounded-lg transition-all"
                style={{
                  color: autoNext ? '#f59e0b' : 'var(--text-muted)',
                  background: autoNext ? 'rgba(245,158,11,0.1)' : 'transparent',
                  border: autoNext ? '1px solid rgba(245,158,11,0.2)' : '1px solid transparent',
                }}
              >
                AUTO
              </button>
            )}
          </div>

          {/* Progress timeline (mini) */}
          {!isRadio ? (
            <div className="w-full flex items-center gap-2">
              <span className="text-[10px] font-mono w-9 text-start flex-shrink-0" style={{ color: 'var(--text-muted)' }}>
                {formatTime(progress)}
              </span>
              <div className="relative flex-1 h-1 rounded-full" style={{ background: 'rgba(245,158,11,0.12)' }}>
                <div
                  className="absolute inset-y-0 start-0 rounded-full transition-all"
                  style={{
                    width: `${progressPct}%`,
                    background: 'linear-gradient(to end, #d97706, #fbbf24)',
                    boxShadow: '0 0 6px rgba(245,158,11,0.5)',
                  }}
                />
                <input
                  type="range" min={0} max={duration || 100} value={progress}
                  onChange={(e) => seek(Number(e.target.value))}
                  className="absolute inset-0 w-full opacity-0 cursor-pointer"
                  style={{ height: '100%' }}
                />
              </div>
              <span className="text-[10px] font-mono w-9 text-end flex-shrink-0" style={{ color: 'var(--text-muted)' }}>
                {formatTime(duration)}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs" style={{ color: '#34d399' }}>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {t('common.liveAudioBroadcast')}
            </div>
          )}
        </div>

        {/* ── Right Controls ── */}
        <div className="flex items-center gap-2.5 w-1/4 justify-end flex-shrink-0">
          {/* Speed */}
          {!isRadio && (
            <div className="relative">
              <button
                onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all"
                style={{
                  background: 'rgba(245,158,11,0.07)',
                  color: 'var(--text-secondary)',
                  border: '1px solid rgba(245,158,11,0.15)',
                }}
              >
                <Gauge className="w-3.5 h-3.5" style={{ color: '#f59e0b' }} />
                {playbackRate}x
              </button>
              {showSpeedMenu && (
                <div
                  className="absolute bottom-full mb-2 end-0 w-28 rounded-2xl shadow-2xl p-1 z-50"
                  style={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="text-[10px] px-3 py-1 font-semibold" style={{ color: 'var(--text-muted)' }}>
                    {t('common.audioSpeed')}
                  </div>
                  {speedOptions.map((speed) => (
                    <button
                      key={speed}
                      onClick={() => { setPlaybackRate(speed); setShowSpeedMenu(false); }}
                      className="w-full text-start px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
                      style={{
                        color: playbackRate === speed ? '#f59e0b' : 'var(--text-secondary)',
                        background: playbackRate === speed ? 'rgba(245,158,11,0.1)' : 'transparent',
                        fontWeight: playbackRate === speed ? 700 : undefined,
                      }}
                    >
                      {speed}x {speed === 1 && t('common.normalSpeed')}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Volume */}
          <div className="flex items-center gap-1.5">
            <button onClick={toggleMute} style={{ color: isMuted || volume === 0 ? '#f87171' : 'var(--text-secondary)' }}>
              {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range" min={0} max={1} step={0.01}
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-18"
            />
          </div>

          {/* Queue */}
          {!isRadio && (
            <button
              onClick={() => setShowQueue(!showQueue)}
              className="p-2 rounded-xl transition-all"
              style={{
                color: showQueue ? '#f59e0b' : 'var(--text-secondary)',
                background: showQueue ? 'rgba(245,158,11,0.1)' : 'transparent',
                border: showQueue ? '1px solid rgba(245,158,11,0.2)' : '1px solid transparent',
              }}
            >
              <ListMusic className="w-4 h-4" />
            </button>
          )}

          {/* Expand toggle */}
          <button
            onClick={() => setExpanded(true)}
            className="p-2 rounded-xl transition-all"
            style={{ color: 'var(--text-muted)' }}
            title="Expand player"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ── Queue Drawer ── */}
      {showQueue && !isRadio && (
        <div
          className="absolute bottom-20 end-4 w-96 max-h-[480px] rounded-2xl shadow-2xl z-40 flex flex-col overflow-hidden"
          style={{
            background: 'rgba(14,17,23,0.97)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(245,158,11,0.15)',
            boxShadow: '0 -4px 40px rgba(245,158,11,0.08)',
          }}
        >
          <div
            className="p-4 flex items-center justify-between"
            style={{ borderBottom: '1px solid rgba(245,158,11,0.1)' }}
          >
            <div className="flex items-center gap-2">
              <ListMusic className="w-4 h-4" style={{ color: '#f59e0b' }} />
              <h3 className="font-bold text-sm font-cairo" style={{ color: 'var(--text-primary)' }}>
                {t('audioPlayer.queueTitle', { count: queue.length })}
              </h3>
            </div>
            <button
              onClick={() => setShowQueue(false)}
              className="p-1 rounded-lg"
              style={{ color: 'var(--text-muted)' }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-y-auto p-2 space-y-0.5">
            {queue.length === 0 ? (
              <div className="p-8 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                {t('audioPlayer.queueEmpty')}
              </div>
            ) : (
              queue.map((item, idx) => {
                const isCurrent = idx === queueIndex;
                return (
                  <button
                    key={`${item.surahId}_${idx}`}
                    onClick={() => playTrack({
                      type: 'surah',
                      surahId: item.surahId, surahName: item.surahName,
                      reciterId: item.reciterId, reciterName: item.reciterName,
                      moshafId: item.moshafId, moshafName: item.moshafName,
                      server: item.server, audioUrl: item.audioUrl,
                    }, queue)}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl text-start transition-all"
                    style={{
                      background: isCurrent ? 'rgba(245,158,11,0.12)' : 'transparent',
                      border: isCurrent ? '1px solid rgba(245,158,11,0.2)' : '1px solid transparent',
                      color: isCurrent ? '#f59e0b' : 'var(--text-secondary)',
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-mono flex-shrink-0"
                        style={{
                          background: isCurrent ? '#f59e0b' : 'rgba(245,158,11,0.08)',
                          color: isCurrent ? '#0a0600' : 'var(--text-muted)',
                          fontWeight: isCurrent ? 700 : undefined,
                        }}
                      >
                        {item.surahId}
                      </span>
                      <div>
                        <div className="text-sm font-semibold" style={{ color: isCurrent ? '#f59e0b' : 'var(--text-primary)' }}>
                          {t('common.surah')} {item.surahName}
                        </div>
                        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          {item.reciterName}
                        </div>
                      </div>
                    </div>
                    {isCurrent && isPlaying && (
                      <SoundwaveBars playing={isPlaying} />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </>
  );
};
