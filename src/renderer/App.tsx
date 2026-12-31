import React, { useState, useEffect } from 'react';
import type { Surah, Reciter, Riwayah, Radio, RecentRead } from '@/shared/types';
import { Mp3QuranApi } from './services/mp3quran/api';
import { buildDefaultSurahPlayback } from './services/mp3quran/queueBuilder';
import { usePlayerStore } from './store/usePlayerStore';
import { useSettingsStore } from './store/useSettingsStore';
import { Sidebar, PageId } from './components/Sidebar/Sidebar';
import { Header } from './components/Header/Header';
import { AudioPlayer } from './components/AudioPlayer/AudioPlayer';
import { MoshafModal } from './components/MoshafModal/MoshafModal';
import { ReciterPickerModal } from './components/ReciterPickerModal/ReciterPickerModal';

// Pages
import { Home } from './pages/Home/Home';
import { Surahs } from './pages/Surahs/Surahs';
import { Reciters } from './pages/Reciters/Reciters';
import { RadioPage } from './pages/Radio/Radio';
import { Favorites } from './pages/Favorites/Favorites';
import { Settings } from './pages/Settings/Settings';
import { SearchResults } from './pages/SearchResults/SearchResults';
import { Skeleton } from './components/Skeleton/Skeleton';
import { useTranslation } from './i18n';

export const App: React.FC = () => {
  const { language, dir } = useTranslation();
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [searchQuery, setSearchQuery] = useState('');

  // Data states
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [reciters, setReciters] = useState<Reciter[]>([]);
  const [riwayat, setRiwayat] = useState<Riwayah[]>([]);
  const [radios, setRadios] = useState<Radio[]>([]);
  const [recentReads, setRecentReads] = useState<RecentRead[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [selectedReciter, setSelectedReciter] = useState<Reciter | null>(null);
  const [selectedSurahForReciter, setSelectedSurahForReciter] = useState<Surah | null>(null);

  const { initAudioListeners, playTrack } = usePlayerStore();
  const { defaultReciterId, defaultMoshafId, minimizeToTrayOnClose } = useSettingsStore();

  // Initialize Audio & Listeners on mount
  useEffect(() => {
    initAudioListeners();
  }, [initAudioListeners]);

  // The main process owns the window, so it needs to know the close behaviour
  useEffect(() => {
    window.electronAPI?.app.setMinimizeToTrayOnClose(minimizeToTrayOnClose).catch(console.error);
  }, [minimizeToTrayOnClose]);

  // Load API Catalog Data based on current language
  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        setIsLoading(true);
        const [suwarData, recitersData, riwayatData, radiosData, readsData] = await Promise.all([
          Mp3QuranApi.getSuwar(language),
          Mp3QuranApi.getReciters({ language }),
          Mp3QuranApi.getRiwayat(language),
          Mp3QuranApi.getRadios(language),
          Mp3QuranApi.getRecentReads(language),
        ]);

        if (isMounted) {
          setSurahs(suwarData);
          setReciters(recitersData);
          setRiwayat(riwayatData);
          setRadios(radiosData);
          setRecentReads(readsData);
        }
      } catch (error) {
        console.error('Error loading Quran catalog data:', error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [language]);

  // Quick play surah using the default reciter, or the first one who recorded it
  const handlePlaySurahDirect = (surah: Surah) => {
    const playback = buildDefaultSurahPlayback(
      reciters,
      surah.id,
      language,
      defaultReciterId,
      defaultMoshafId
    );
    if (playback) playTrack(playback.track, playback.queue);
  };

  return (
    <div dir={dir} className="app-canvas flex h-screen w-screen text-slate-800 dark:text-slate-100 overflow-hidden font-sans">
      {/* 1. Permanent Sidebar */}
      <Sidebar
        currentPage={currentPage}
        onSelectPage={(page) => {
          setCurrentPage(page);
          setSearchQuery('');
        }}
      />

      {/* 2. Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Top Header */}
        <Header
          currentPage={currentPage}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* Scrollable Page Body */}
        <main className="flex-1 overflow-y-auto px-8 py-7 relative">
          {isLoading ? (
            <div className="space-y-6">
              <Skeleton className="h-48 w-full rounded-3xl" />
              <div className="grid grid-cols-3 gap-4">
                <Skeleton className="h-32 rounded-2xl" />
                <Skeleton className="h-32 rounded-2xl" />
                <Skeleton className="h-32 rounded-2xl" />
              </div>
              <div className="grid grid-cols-4 gap-4">
                <Skeleton className="h-40 rounded-2xl" />
                <Skeleton className="h-40 rounded-2xl" />
                <Skeleton className="h-40 rounded-2xl" />
                <Skeleton className="h-40 rounded-2xl" />
              </div>
            </div>
          ) : searchQuery.trim() ? (
            <SearchResults
              query={searchQuery}
              surahs={surahs}
              reciters={reciters}
              radios={radios}
              onClearSearch={() => setSearchQuery('')}
              onPlaySurahDirect={handlePlaySurahDirect}
              onSelectReciter={setSelectedReciter}
              onOpenReciterPicker={setSelectedSurahForReciter}
            />
          ) : (
            <>
              {currentPage === 'home' && (
                <Home
                  surahs={surahs}
                  reciters={reciters}
                  radios={radios}
                  recentReads={recentReads}
                  onNavigate={setCurrentPage}
                  onSelectReciter={setSelectedReciter}
                  onPlaySurahDirect={handlePlaySurahDirect}
                />
              )}

              {currentPage === 'surahs' && (
                <Surahs
                  surahs={surahs}
                  searchQuery={searchQuery}
                  onPlayDirect={handlePlaySurahDirect}
                  onOpenReciterPicker={setSelectedSurahForReciter}
                />
              )}

              {currentPage === 'reciters' && (
                <Reciters
                  reciters={reciters}
                  riwayat={riwayat}
                  searchQuery={searchQuery}
                  onSelectReciter={setSelectedReciter}
                />
              )}

              {currentPage === 'radio' && (
                <RadioPage radios={radios} searchQuery={searchQuery} />
              )}

              {currentPage === 'favorites' && (
                <Favorites
                  surahs={surahs}
                  reciters={reciters}
                  radios={radios}
                  onPlaySurahDirect={handlePlaySurahDirect}
                  onOpenReciterPicker={setSelectedSurahForReciter}
                  onSelectReciter={setSelectedReciter}
                />
              )}

              {currentPage === 'settings' && <Settings />}
            </>
          )}
        </main>

        {/* 3. Persistent Bottom Audio Player */}
        <AudioPlayer />
      </div>

      {/* Reciter Details & Moshaf Modal */}
      {selectedReciter && (
        <MoshafModal
          reciter={selectedReciter}
          onClose={() => setSelectedReciter(null)}
        />
      )}

      {/* Reciter Picker for Specific Surah Modal */}
      {selectedSurahForReciter && (
        <ReciterPickerModal
          surah={selectedSurahForReciter}
          reciters={reciters}
          onClose={() => setSelectedSurahForReciter(null)}
        />
      )}
    </div>
  );
};
