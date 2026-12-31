import { describe, it, expect } from 'vitest';
import {
  buildDefaultSurahPlayback,
  buildSurahPlayback,
} from '@/renderer/services/mp3quran/queueBuilder';
import type { Moshaf, Reciter } from '@/shared/types';

const moshaf = (id: number, surah_list: string): Moshaf => ({
  id,
  name: `moshaf ${id}`,
  server: `https://cdn.mp3quran.net/${id}/`,
  surah_total: surah_list.split(',').length,
  moshaf_type: 11,
  surah_list,
});

const partialReciter: Reciter = { id: 7, name: 'Partial', letter: 'P', moshaf: [moshaf(70, '2,3')] };
const defaultReciter: Reciter = {
  id: 123,
  name: 'Alafasy',
  letter: 'A',
  moshaf: [moshaf(124, '1,2'), moshaf(123, '1,2,4')],
};
const reciters = [partialReciter, defaultReciter];

describe('Feature: Direct surah playback', () => {
  it('uses the default reciter and moshaf, queueing the whole moshaf', () => {
    const playback = buildDefaultSurahPlayback(reciters, 2, 'ar', 123, 123);

    expect(playback?.track).toMatchObject({
      reciterId: 123,
      moshafId: 123,
      audioUrl: 'https://cdn.mp3quran.net/123/002.mp3',
    });
    expect(playback?.queue.map((q) => q.surahId)).toEqual([1, 2, 4]);
  });

  it('falls back to a reciter who recorded the surah when the default did not', () => {
    const playback = buildDefaultSurahPlayback(reciters, 3, 'ar', 123, 123);
    expect(playback?.track.reciterId).toBe(7);
  });

  it('returns null when nobody recorded the surah', () => {
    expect(buildDefaultSurahPlayback(reciters, 114, 'ar', 123, 123)).toBeNull();
  });

  it('names surahs in the requested language', () => {
    expect(buildSurahPlayback(defaultReciter, 1, 'ar')?.track.surahName).toBe('الفاتحة');
    expect(buildSurahPlayback(defaultReciter, 1, 'en')?.track.surahName).toBe('Al-Fatihah');
  });
});
