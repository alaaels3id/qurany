import { contextBridge, ipcRenderer } from 'electron';
import type { ElectronAPI } from '../shared/types';

const electronAPI: ElectronAPI = {
  app: {
    minimizeToTray: () => ipcRenderer.invoke('app:minimizeToTray'),
    setMinimizeToTrayOnClose: (enabled: boolean) =>
      ipcRenderer.invoke('app:setMinimizeToTrayOnClose', enabled),
    quit: () => ipcRenderer.invoke('app:quit'),
    minimizeWindow: () => ipcRenderer.invoke('app:minimizeWindow'),
    maximizeWindow: () => ipcRenderer.invoke('app:maximizeWindow'),
    closeWindow: () => ipcRenderer.invoke('app:closeWindow'),
    isMaximized: () => ipcRenderer.invoke('app:isMaximized'),
    toggleFullscreen: () => ipcRenderer.invoke('app:toggleFullscreen'),
  },
  tray: {
    updateTrackInfo: (title: string, subtitle?: string, isPlaying?: boolean) =>
      ipcRenderer.invoke('tray:updateTrackInfo', title, subtitle, isPlaying),
    updatePlayerState: (state) =>
      ipcRenderer.invoke('tray:updatePlayerState', state),
  },
  notifications: {
    show: (title: string, body: string) =>
      ipcRenderer.invoke('notifications:show', title, body),
  },
  updater: {
    check: () => ipcRenderer.invoke('updater:check'),
    download: () => ipcRenderer.invoke('updater:download'),
    install: () => ipcRenderer.invoke('updater:install'),
    getStatus: () => ipcRenderer.invoke('updater:getStatus'),
    onStatusChange: (callback) => {
      const subscription = (_event: any, status: any) => {
        callback(status);
      };
      ipcRenderer.on('updater:status', subscription);
      return () => {
        ipcRenderer.removeListener('updater:status', subscription);
      };
    },
  },
  onMediaAction: (callback) => {
    const subscription = (_event: any, action: any, payload?: any) => {
      callback(action, payload);
    };
    ipcRenderer.on('media-action', subscription);
    return () => {
      ipcRenderer.removeListener('media-action', subscription);
    };
  },
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);
