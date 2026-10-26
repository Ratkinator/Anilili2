const { app, BrowserWindow, shell, ipcMain, Menu } = require('electron');
const path = require('path');
const http = require('http');

let mainWindow = null;

// Ensure single instance
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

// Function to check if local server is already running on port 3400
function isServerRunning(port = 3400) {
  return new Promise((resolve) => {
    const req = http.get(`http://localhost:${port}/api/rpc/status`, (res) => {
      resolve(true);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(500, () => {
      req.abort();
      resolve(false);
    });
  });
}

async function ensureServerRunning() {
  const running = await isServerRunning(3400);
  if (!running) {
    try {
      require('./server.js');
      console.log('[Electron Main] Internal server started on port 3400');
    } catch (e) {
      console.error('[Electron Main] Error starting internal server:', e);
    }
  } else {
    console.log('[Electron Main] Existing server found on port 3400');
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    title: 'Anilili',
    backgroundColor: '#12131a',
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false, // Ensures video stream embeds aren't blocked by CORS or sandbox policies
      allowRunningInsecureContent: true
    }
  });

  Menu.setApplicationMenu(null); // Clean window without browser toolbars

  mainWindow.loadURL('http://localhost:3400');

  // Ad and popup interceptor: Block unwanted redirects/popups from video iframe players
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    const lower = url.toLowerCase();
    // Allow legitimate authentication or official links to open in default browser
    if (lower.includes('anilist.co') || lower.includes('discord.com')) {
      shell.openExternal(url);
    }
    // Block all annoying casino, ad, and tracker popups
    return { action: 'deny' };
  });

  // Prevent rogue top-frame navigation (stops video iframe from redirecting the entire app window)
  mainWindow.webContents.on('will-navigate', (event, navigationUrl) => {
    const parsed = new URL(navigationUrl);
    if (parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
      event.preventDefault();
      // Only open in browser if user clicked an external link like Anilist or Discord
      if (navigationUrl.includes('anilist.co') || navigationUrl.includes('discord.com')) {
        shell.openExternal(navigationUrl);
      }
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  await ensureServerRunning();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', () => {
  try {
    const discordRpc = require('./discord-rpc');
    discordRpc.disconnect();
  } catch (e) {}
});

app.on('window-all-closed', () => {
  try {
    const discordRpc = require('./discord-rpc');
    discordRpc.disconnect();
  } catch (e) {}
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
