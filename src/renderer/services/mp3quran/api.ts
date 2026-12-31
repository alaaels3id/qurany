import type { Surah, Reciter, Riwayah, Radio, RecentRead } from '@/shared/types';
import { QURAN_SURAHS } from '@/shared/constants/quran';

const BASE_URL = 'https://mp3quran.net/api/v3';
const CACHE_PREFIX = 'qurany_cache_';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

function readCacheEntry<T>(key: string): CacheEntry<T> | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    console.error('Cache read error:', err);
    return null;
  }
}

function setInCache<T>(key: string, data: T): void {
  try {
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
    };
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
  } catch (err) {
    console.error('Cache write error:', err);
  }
}

/**
 * Returns a catalog list from fresh cache, then the network, then expired cache.
 * Resolves to an empty list only when none of them has data.
 */
async function fetchCatalog<T>(
  endpoint: string,
  responseKey: string,
  cacheKey: string,
  query: URLSearchParams
): Promise<T[]> {
  const cached = readCacheEntry<T[]>(cacheKey);
  const hasCachedData = Boolean(cached?.data?.length);
  if (cached && hasCachedData && Date.now() - cached.timestamp <= CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    const res = await fetch(`${BASE_URL}/${endpoint}?${query.toString()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const items: T[] = json[responseKey] || [];
    if (items.length > 0) {
      setInCache(cacheKey, items);
      return items;
    }
  } catch (err) {
    console.warn(`Failed to fetch ${endpoint}, using offline data if available`, err);
  }

  return cached && hasCachedData ? cached.data : [];
}

export class Mp3QuranApi {
  /**
   * Fetch all 114 Suwar
   */
  static async getSuwar(language = 'ar'): Promise<Surah[]> {
    const suwar = await fetchCatalog<Surah>(
      'suwar',
      'suwar',
      `suwar_${language}`,
      new URLSearchParams({ language })
    );
    if (suwar.length > 0) return suwar;

    // Fallback to built-in full Quran metadata
    return QURAN_SURAHS.map((s) => ({
      id: s.id,
      name: s.name,
      name_en: s.englishName,
      name_translation: s.englishTranslation,
      start_page: s.startPage,
      end_page: s.endPage,
      makkia: s.makkia,
      ayah_count: s.ayahCount,
    }));
  }

  /**
   * Fetch reciters list with their associated Moshafs
   */
  static async getReciters(params?: {
    language?: string;
    reciter?: number;
    rewaya?: number;
    sura?: number;
  }): Promise<Reciter[]> {
    const query = new URLSearchParams({ language: params?.language || 'ar' });
    if (params?.reciter) query.append('reciter', String(params.reciter));
    if (params?.rewaya) query.append('rewaya', String(params.rewaya));
    if (params?.sura) query.append('sura', String(params.sura));

    return fetchCatalog<Reciter>('reciters', 'reciters', `reciters_${query.toString()}`, query);
  }

  /**
   * Fetch all Riwayat (Narrations)
   */
  static async getRiwayat(language = 'ar'): Promise<Riwayah[]> {
    const query = new URLSearchParams({ language });
    return fetchCatalog<Riwayah>('riwayat', 'riwayat', `riwayat_${language}`, query);
  }

  /**
   * Fetch Radio stations
   */
  static async getRadios(language = 'ar'): Promise<Radio[]> {
    const query = new URLSearchParams({ language });
    return fetchCatalog<Radio>('radios', 'radios', `radios_${language}`, query);
  }

  /**
   * Fetch Recent Reads
   */
  static async getRecentReads(language = 'ar'): Promise<RecentRead[]> {
    const query = new URLSearchParams({ language });
    return fetchCatalog<RecentRead>('recent_reads', 'recent_reads', `recent_reads_${language}`, query);
  }

  /**
   * Clear API cache
   */
  static clearCache(): void {
    const keys = Object.keys(localStorage);
    for (const key of keys) {
      if (key.startsWith(CACHE_PREFIX)) {
        localStorage.removeItem(key);
      }
    }
  }
}
