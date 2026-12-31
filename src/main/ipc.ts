import { ipcMain, BrowserWindow, app } from 'electron';
import { updateTrayTrackInfo, updateTrayPlayerState } from './tray';
import { showNotification } from './notifications';
import {
  checkForUpdates,
  downloadUpdate,
  quitAndInstallUpdate,
  getUpdaterStatus,
} from './updater';
import type { TrayPlayerState } from '../shared/types';

let minimizeToTrayOnClose = true;

export function shouldMinimizeToTrayOnClose(): boolean {
  return minimizeToTrayOnClose;
}

export function registerIpcHandlers(mainWindow: BrowserWindow) {
  // App Window Controls
  ipcMain.handle('app:minimizeToTray', () => {
    mainWindow.hide();
  });

  ipcMain.handle('app:setMinimizeToTrayOnClose', (_event, enabled: boolean) => {
    minimizeToTrayOnClose = enabled;
  });

  ipcMain.handle('app:quit', () => {
    (app as any).isQuitting = true;
    app.quit();
  });

  ipcMain.handle('app:minimizeWindow', () => {
    mainWindow.minimize();
  });

  ipcMain.handle('app:maximizeWindow', () => {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  });

  ipcMain.handle('app:closeWindow', () => {
    mainWindow.close();
  });

  ipcMain.handle('app:isMaximized', () => {
    return mainWindow.isMaximized();
  });

  ipcMain.handle('app:toggleFullscreen', () => {
    const isFS = !mainWindow.isFullScreen();
    mainWindow.setFullScreen(isFS);
    return isFS;
  });

  // System Tray Updates
  ipcMain.handle(
    'tray:updateTrackInfo',
    (_event, title: string, subtitle?: string, isPlaying?: boolean) => {
      updateTrayTrackInfo(mainWindow, title, subtitle, isPlaying);
    }
  );

  ipcMain.handle(
    'tray:updatePlayerState',
    (_event, state: TrayPlayerState) => {
      updateTrayPlayerState(mainWindow, state);
    }
  );

  // Notifications
  ipcMain.handle('notifications:show', (_event, title: string, body: string) => {
    showNotification(title, body);
  });

  // Auto Updater
  ipcMain.handle('updater:check', async () => {
    return await checkForUpdates();
  });

  ipcMain.handle('updater:download', async () => {
    return await downloadUpdate();
  });

  ipcMain.handle('updater:install', () => {
    quitAndInstallUpdate();
  });

  ipcMain.handle('updater:getStatus', () => {
    return getUpdaterStatus();
  });
}
