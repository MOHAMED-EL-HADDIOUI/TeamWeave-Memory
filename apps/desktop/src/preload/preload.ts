import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electron', {
  store: {
    get: (key: string) => ipcRenderer.invoke('store:get', key),
    set: (key: string, value: unknown) => ipcRenderer.invoke('store:set', key, value),
    delete: (key: string) => ipcRenderer.invoke('store:delete', key),
    clear: () => ipcRenderer.invoke('store:clear'),
  },
  dialog: {
    showOpenDialog: (options: Electron.OpenDialogOptions) => ipcRenderer.invoke('dialog:show-open', options),
    showSaveDialog: (options: Electron.SaveDialogOptions) => ipcRenderer.invoke('dialog:show-save', options),
    showMessageBox: (options: Electron.MessageBoxOptions) => ipcRenderer.invoke('dialog:show-message', options),
  },
  shell: {
    openExternal: (url: string) => ipcRenderer.invoke('shell:open-external', url),
    openPath: (path: string) => ipcRenderer.invoke('shell:open-path', path),
  },
  app: {
    getVersion: () => ipcRenderer.invoke('app:get-version'),
    getName: () => ipcRenderer.invoke('app:get-name'),
    getPath: (name: Electron.PathName) => ipcRenderer.invoke('app:get-path', name),
  },
  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close'),
    hide: () => ipcRenderer.invoke('window:hide'),
    show: () => ipcRenderer.invoke('window:show'),
    isMaximized: () => ipcRenderer.invoke('window:is-maximized'),
  },
  notifications: {
    show: (title: string, body: string, options?: Electron.NotificationConstructorOptions) =>
      ipcRenderer.invoke('notifications:show', title, body, options),
  },
  updater: {
    check: () => ipcRenderer.invoke('updater:check'),
  },
  on: (channel: string, callback: (...args: unknown[]) => void) => {
    const validChannels = ['menu-action', 'update-available', 'update-downloaded'];
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (_, ...args) => callback(...args));
    }
  },
  off: (channel: string, callback: (...args: unknown[]) => void) => {
    const validChannels = ['menu-action', 'update-available', 'update-downloaded'];
    if (validChannels.includes(channel)) {
      ipcRenderer.removeListener(channel, callback);
    }
  },
});

contextBridge.exposeInMainWorld('versions', {
  node: process.versions.node,
  chrome: process.versions.chrome,
  electron: process.versions.electron,
});