const { app, BrowserWindow, shell, Menu, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');

// Path to shared database file synchronizing Website and Windows Desktop Application
const sharedDbDir = path.join(os.homedir(), '.cyberaware');
const sharedDbFile = path.join(sharedDbDir, 'shared_database.json');

function ensureSharedDbDir() {
  if (!fs.existsSync(sharedDbDir)) {
    try {
      fs.mkdirSync(sharedDbDir, { recursive: true });
    } catch {
      // Ignore
    }
  }
}

// IPC Handlers for shared multi-platform data access
ipcMain.handle('cyberaware:read-shared-db', async () => {
  try {
    ensureSharedDbDir();
    if (fs.existsSync(sharedDbFile)) {
      const content = fs.readFileSync(sharedDbFile, 'utf8');
      return JSON.parse(content);
    }
  } catch (err) {
    console.error('Error reading shared database in Electron main:', err);
  }
  return null;
});

ipcMain.handle('cyberaware:write-shared-db', async (_event, data) => {
  try {
    ensureSharedDbDir();
    fs.writeFileSync(sharedDbFile, JSON.stringify(data, null, 2), 'utf8');
    return { success: true };
  } catch (err) {
    console.error('Error writing shared database in Electron main:', err);
    return { success: false, error: err.message };
  }
});

// Enforce single-instance lock
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
  process.exit(0);
}

let mainWindow = null;

function createWindow() {
  const iconPath = process.platform === 'win32'
    ? path.join(__dirname, 'icon.ico')
    : path.join(__dirname, 'icon.png');

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 960,
    minHeight: 620,
    title: 'CyberAware — Cybercrime Awareness & Prevention',
    icon: iconPath,
    backgroundColor: '#090C10',
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false, // Allows preload IPC to communicate smoothly
      spellcheck: false,
    },
  });

  // Remove default application menu completely for clean, native desktop look
  Menu.setApplicationMenu(null);

  // Show window smoothly once ready
  mainWindow.once('ready-to-show', () => {
    if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  // Intercept new window requests (target="_blank", window.open) and open in default OS browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http:') || url.startsWith('https:')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  // Intercept navigation to external links
  mainWindow.webContents.on('will-navigate', (event, url) => {
    const isFileUrl = url.startsWith('file://');
    const isDevUrl = url.startsWith('http://localhost:3000') || url.startsWith('http://127.0.0.1:3000');
    if (!isFileUrl && !isDevUrl) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  // Load production dist or local dev server
  const isDev = process.env.NODE_ENV === 'development' || process.argv.includes('--dev');
  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
