import { app, BrowserWindow, ipcMain, dialog, shell, nativeImage, Tray, Menu, Notification } from 'electron';
import { join } from 'path';
import { writeFileSync, existsSync, readFileSync } from 'fs';

interface Store {
  get(key: string): unknown;
  set(key: string, value: unknown): void;
  delete(key: string): void;
  clear(): void;
}

class ElectronStore implements Store {
  private path: string;
  private data: Record<string, unknown>;

  constructor(options: { name?: string } = {}) {
    this.path = join(app.getPath('userData'), `${options.name || 'config'}.json`);
    this.data = this.load();
  }

  private load(): Record<string, unknown> {
    if (existsSync(this.path)) {
      try {
        return JSON.parse(readFileSync(this.path, 'utf-8'));
      } catch {
        return {};
      }
    }
    return {};
  }

  private save(): void {
    writeFileSync(this.path, JSON.stringify(this.data, null, 2));
  }

  get(key: string): unknown {
    return this.data[key];
  }

  set(key: string, value: unknown): void {
    this.data[key] = value;
    this.save();
  }

  delete(key: string): void {
    delete this.data[key];
    this.save();
  }

  clear(): void {
    this.data = {};
    this.save();
  }
}

const store = new ElectronStore({ name: 'teamweave-memory' });

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let isQuitting = false;

function createWindow(): BrowserWindow {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 720,
    webPreferences: {
      preload: join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
    icon: join(__dirname, '../../resources/icon.png'),
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    show: false,
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault();
      mainWindow?.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  return mainWindow;
}

function createTray(): void {
  const icon = nativeImage.createFromPath(join(__dirname, '../../resources/tray-icon.png'));
  tray = new Tray(icon.resize({ width: 16, height: 16 }));

  const contextMenu = Menu.buildFromTemplate([
    { label: 'Show TeamWeave Memory', click: () => mainWindow?.show() },
    { type: 'separator' },
    { label: 'Quick Search', click: () => { mainWindow?.show(); mainWindow?.webContents.send('menu-action', 'quick-search'); } },
    { label: 'New Memory', click: () => { mainWindow?.show(); mainWindow?.webContents.send('menu-action', 'new-memory'); } },
    { type: 'separator' },
    { label: 'Quit', click: () => { isQuitting = true; app.quit(); } },
  ]);

  tray.setToolTip('TeamWeave Memory');
  tray.setContextMenu(contextMenu);
  tray.on('double-click', () => mainWindow?.show());
}

function setupIpc(): void {
  ipcMain.handle('store:get', (_, key: string) => store.get(key));
  ipcMain.handle('store:set', (_, key: string, value: unknown) => store.set(key, value));
  ipcMain.handle('store:delete', (_, key: string) => store.delete(key));
  ipcMain.handle('store:clear', () => store.clear());

  ipcMain.handle('dialog:show-open', async (_, options) => {
    return dialog.showOpenDialog(mainWindow!, options);
  });

  ipcMain.handle('dialog:show-save', async (_, options) => {
    return dialog.showSaveDialog(mainWindow!, options);
  });

  ipcMain.handle('dialog:show-message', async (_, options) => {
    return dialog.showMessageBox(mainWindow!, options);
  });

  ipcMain.handle('shell:open-external', async (_, url: string) => {
    return shell.openExternal(url);
  });

  ipcMain.handle('shell:open-path', async (_, path: string) => {
    return shell.openPath(path);
  });

  ipcMain.handle('app:get-version', () => app.getVersion());
  ipcMain.handle('app:get-name', () => app.getName());
  ipcMain.handle('app:get-path', (_, name: Parameters<typeof app.getPath>[0]) => app.getPath(name));

  ipcMain.handle('window:minimize', () => mainWindow?.minimize());
  ipcMain.handle('window:maximize', () => mainWindow?.maximize());
  ipcMain.handle('window:close', () => mainWindow?.close());
  ipcMain.handle('window:hide', () => mainWindow?.hide());
  ipcMain.handle('window:show', () => mainWindow?.show());
  ipcMain.handle('window:is-maximized', () => mainWindow?.isMaximized());

  ipcMain.handle('notifications:show', (_, title: string, body: string, options?: Electron.NotificationConstructorOptions) => {
    if (store.get('notificationsEnabled')) {
      new Notification({ title, body, ...options }).show();
    }
  });

  ipcMain.handle('updater:check', async () => {
    if (process.env.NODE_ENV !== 'development') {
      // Auto-updater check would go here
    }
  });
}

app.on('ready', () => {
  createWindow();
  createTray();
  setupIpc();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  isQuitting = true;
});

app.on('will-quit', () => {
  // Cleanup
});

if (process.platform === 'win32') {
  app.setAppUserModelId('com.teamweave.memory');
}