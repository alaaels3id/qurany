import type { ActiveTrack, Moshaf, QueueItem, Reciter } from '@/shared/types';
import { QURAN_SURAHS } from '@/shared/constants/quran';
import { AudioUrlBuilder } from './urlBuilder';

/** Parses a moshaf's comma-separated surah list ("1,2,3") into surah IDs. */
export function getMoshafSurahIds(moshaf: Moshaf): number[] {
  return (moshaf.surah_list || '')
    .split(',')
    .map((id) => parseInt(id.trim(), 10))
    .filter((id) => !isNaN(id));
}

/** Finds a reciter's moshaf containing the surah, favouring the preferred one. */
export function findMoshafForSurah(
  reciter: Reciter,
  surahId: number,
  preferredMoshafId?: number
): Moshaf | undefined {
  const candidates = (reciter.moshaf || []).filter((m) => getMoshafSurahIds(m).includes(surahId));
  return candidates.find((m) => m.id === preferredMoshafId) || candidates[0];
}

/** Builds the playback queue of every surah available in a moshaf. */
export function buildMoshafQueue(
  reciter: Reciter,
  moshaf: Moshaf,
  language: 'ar' | 'en'
): QueueItem[] {
  const surahIds = new Set(getMoshafSurahIds(moshaf));
  return QURAN_SURAHS.filter((s) => surahIds.has(s.id)).map((s) => ({
    surahId: s.id,
    surahName: language === 'ar' ? s.name : s.englishName,
    reciterId: reciter.id,
    reciterName: reciter.name,
    moshafId: moshaf.id,
    moshafName: moshaf.name,
    server: moshaf.server,
    audioUrl: AudioUrlBuilder.buildSurahUrl(moshaf.server, s.id),
  }));
}

export interface SurahPlayback {
  track: ActiveTrack;
  queue: QueueItem[];
}

/** Resolves a surah to a track plus the rest of its moshaf as the queue. */
export function buildSurahPlayback(
  reciter: Reciter,
  surahId: number,
  language: 'ar' | 'en',
  preferredMoshafId?: number
): SurahPlayback | null {
  const moshaf = findMoshafForSurah(reciter, surahId, preferredMoshafId);
  if (!moshaf) return null;

  const queue = buildMoshafQueue(reciter, moshaf, language);
  const item = queue.find((q) => q.surahId === surahId);
  return item ? { track: { type: 'surah', ...item }, queue } : null;
}

/** Plays with the default reciter, or the first reciter who recorded the surah. */
export function buildDefaultSurahPlayback(
  reciters: Reciter[],
  surahId: number,
  language: 'ar' | 'en',
  defaultReciterId: number,
  defaultMoshafId: number
): SurahPlayback | null {
  const reciter =
    reciters.find((r) => r.id === defaultReciterId && findMoshafForSurah(r, surahId)) ||
    reciters.find((r) => findMoshafForSurah(r, surahId));
  return reciter ? buildSurahPlayback(reciter, surahId, language, defaultMoshafId) : null;
}
