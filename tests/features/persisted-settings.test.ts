import { describe, it, expect, beforeEach, vi } from 'vitest';

const STORAGE_KEY = 'qurany_settings_v1';

async function startAppWith(settings: Record<string, unknown>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  const { useSettingsStore } = await import('@/renderer/store/useSettingsStore');
  const { usePlayerStore } = await import('@/renderer/store/usePlayerStore');
  return { useSettingsStore, usePlayerStore };
}

describe('Feature: Saved settings at startup', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('restores auto-next and playback speed into the player', async () => {
    const { usePlayerStore } = await startAppWith({ autoNext: false, playbackRate: 1.5 });
    expect(usePlayerStore.getState()).toMatchObject({ autoNext: false, playbackRate: 1.5 });
  });

  it('keeps auto-next in sync between settings and player', async () => {
    const { useSettingsStore, usePlayerStore } = await startAppWith({ autoNext: true });

    useSettingsStore.getState().setAutoNext(false);
    expect(usePlayerStore.getState().autoNext).toBe(false);

    usePlayerStore.getState().toggleAutoNext();
    expect(useSettingsStore.getState().autoNext).toBe(true);
    expect(usePlayerStore.getState().autoNext).toBe(true);
  });

  it('corrects the wrong default reciter saved by older versions', async () => {
    const { useSettingsStore } = await startAppWith({ defaultReciterId: 54, defaultMoshafId: 1 });
    expect(useSettingsStore.getState()).toMatchObject({ defaultReciterId: 123, defaultMoshafId: 123 });
  });

  it('keeps a default reciter that was chosen deliberately', async () => {
    const { useSettingsStore } = await startAppWith({ defaultReciterId: 54, defaultMoshafId: 54 });
    expect(useSettingsStore.getState()).toMatchObject({ defaultReciterId: 54, defaultMoshafId: 54 });
  });
});
