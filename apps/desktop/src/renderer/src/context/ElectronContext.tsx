import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface ElectronAPI {
  store: {
    get: (key: string) => Promise<unknown>;
    set: (key: string, value: unknown) => Promise<void>;
    delete: (key: string) => Promise<void>;
    clear: () => Promise<void>;
  };
  dialog: {
    showOpenDialog: (options: Electron.OpenDialogOptions) => Promise<Electron.OpenDialogReturnValue>;
    showSaveDialog: (options: Electron.SaveDialogOptions) => Promise<Electron.SaveDialogReturnValue>;
    showMessageBox: (options: Electron.MessageBoxOptions) => Promise<Electron.MessageBoxReturnValue>;
  };
  shell: {
    openExternal: (url: string) => Promise<void>;
    openPath: (path: string) => Promise<void>;
  };
  app: {
    getVersion: () => Promise<string>;
    getName: () => Promise<string>;
    getPath: (name: string) => Promise<string>;
  };
  window: {
    minimize: () => Promise<void>;
    maximize: () => Promise<void>;
    close: () => Promise<void>;
    hide: () => Promise<void>;
    show: () => Promise<void>;
    isMaximized: () => Promise<boolean>;
  };
  notifications: {
    show: (title: string, body: string, options?: Electron.NotificationConstructorOptions) => Promise<void>;
  };
  on: (channel: string, callback: (...args: unknown[]) => void) => void;
  off: (channel: string, callback: (...args: unknown[]) => void) => void;
}

interface ElectronContextType {
  electron: ElectronAPI | null;
  isElectron: boolean;
  isReady: boolean;
}

const ElectronContext = createContext<ElectronContextType>({
  electron: null,
  isElectron: false,
  isReady: false,
});

export function ElectronProvider({ children }: { children: ReactNode }) {
  const [electron, setElectron] = useState<ElectronAPI | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (window.electron) {
      setElectron(window.electron as ElectronAPI);
    }
    setIsReady(true);
  }, []);

  return (
    <ElectronContext.Provider value={{ electron, isElectron: !!electron, isReady }}>
      {children}
    </ElectronContext.Provider>
  );
}

export function useElectron() {
  const context = useContext(ElectronContext);
  if (!context) {
    throw new Error('useElectron must be used within an ElectronProvider');
  }
  return context;
}

declare global {
  interface Window {
    electron?: ElectronAPI;
    versions: {
      node: string;
      chrome: string;
      electron: string;
    };
  }
}