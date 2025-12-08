const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('path');
const MeetingDetector = require('./src/detection/MeetingDetector');
const MicDetector = require('./src/detection/MicDetector');

let mainWindow = null;
let detector = null;
let micDetector = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 740,
    height: 115,
    frame: false,
    transparent: true,
    resizable: false,
    movable: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));
  mainWindow.setMenuBarVisibility(false);
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  mainWindow.on('closed', () => {
    if (detector) {
      detector.stop();
    }
    mainWindow = null;
  });

  detector = new MeetingDetector();

  detector.onMeetingStart((platform) => {
    console.log(`Auto-starting timer for ${platform} meeting`);
    mainWindow.webContents.send('meeting-detected', platform);
  });

  detector.onMeetingEnd(() => {
    console.log('Auto-stopping timer - meeting ended');
    mainWindow.webContents.send('meeting-ended');
  });

  detector.start();

  micDetector = new MicDetector();
  micDetector.onMicChange((inUse, apps) => {
    console.log(`Mic ${inUse ? 'activated' : 'deactivated'}:`, apps);
    detector.setMicStatus(inUse);
  });
  micDetector.start();
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (detector) {
    detector.stop();
  }
  if (micDetector) {
    micDetector.stop();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.on('app-close', () => {
  if (detector) {
    detector.stop();
  }
  if (micDetector) {
    micDetector.stop();
  }
  app.quit();
});

