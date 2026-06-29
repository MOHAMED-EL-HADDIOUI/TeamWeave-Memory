import { Tray, Menu, nativeImage, BrowserWindow } from 'electron';
import { join } from 'path';

export function createTray(mainWindow: BrowserWindow): Tray {
  const iconPath = join(__dirname, '../../../assets/tray-icon.png');
  let trayIcon;
  
  try {
    trayIcon = nativeImage.createFromPath(iconPath);
    trayIcon = trayIcon.resize({ width: 16, height: 16 });
  } catch {
    trayIcon = nativeImage.createEmpty();
  }

  const tray = new Tray(trayIcon);
  tray.setToolTip('TeamWeave Memory');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show TeamWeave Memory',
      click: () => {
        mainWindow.show();
        mainWindow.focus();
      },
    },
    { type: 'separator' },
    {
      label: 'New Memory',
      click: () => {
        mainWindow.show();
        mainWindow.focus();
        mainWindow.webContents.send('menu-action', 'new-memory');
      },
    },
    {
      label: 'Search',
      click: () => {
        mainWindow.show();
        mainWindow.focus();
        mainWindow.webContents.send('menu-action', 'search');
      },
    },
    { type: 'separator' },
    {
      label: 'Settings',
      click: () => {
        mainWindow.show();
        mainWindow.focus();
        mainWindow.webContents.send('menu-action', 'settings');
      },
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        mainWindow.destroy();
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);

  tray.on('double-click', () => {
    mainWindow.show();
    mainWindow.focus();
  });

  return tray;
}

import { app } from 'electron';