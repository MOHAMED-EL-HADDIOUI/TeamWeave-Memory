import { ipcMain, BrowserWindow, dialog, shell } from 'electron';
import Store from 'electron-store';

export function setupIpcHandlers(mainWindow: BrowserWindow, store: Store) {
  ipcMain.handle('app:get-version', () => app.getVersion());

  ipcMain.handle('app:get-path', (_, name: 'home' | 'userData' | 'temp' | 'exe' | 'desktop' | 'documents' | 'downloads') => {
    return app.getPath(name);
  });

  ipcMain.handle('window:minimize', () => mainWindow.minimize());
  ipcMain.handle('window:maximize', () => {
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
  });
  ipcMain.handle('window:close', () => mainWindow.close());
  ipcMain.handle('window:is-maximized', () => mainWindow.isMaximized());

  ipcMain.handle('dialog:show-save', async (_, options) => {
    return dialog.showSaveDialog(mainWindow, options);
  });

  ipcMain.handle('dialog:show-open', async (_, options) => {
    return dialog.showOpenDialog(mainWindow, options);
  });

  ipcMain.handle('dialog:show-message', async (_, options) => {
    return dialog.showMessageBox(mainWindow, options);
  });

  ipcMain.handle('shell:open-external', async (_, url: string) => {
    return shell.openExternal(url);
  });

  ipcMain.handle('shell:open-path', async (_, path: string) => {
    return shell.openPath(path);
  });

  ipcMain.handle('store:get', (_, key: string) => store.get(key));
  ipcMain.handle('store:set', (_, key: string, value: unknown) => store.set(key, value));
  ipcMain.handle('store:delete', (_, key: string) => store.delete(key));
  ipcMain.handle('store:clear', () => store.clear());

  ipcMain.handle('updater:check', () => {
    // Auto-updater check is handled in main process
  });

  ipcMain.handle('notifications:show', (_, title: string, body: string, options?: Electron.NotificationOptions) => {
    if (store.get('notificationsEnabled')) {
      new Notification({ title, body, ...options }).show();
    }
  });

  ipcMain.on('menu-action', (_, action: string) => {
    mainWindow.webContents.send('menu-action', action);
  });
}

import { app } from 'electron';
import { Notification } from 'electron';