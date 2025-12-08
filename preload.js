const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  closeApp: () => ipcRenderer.send('app-close'),
  onMeetingDetected: (callback) => ipcRenderer.on('meeting-detected', (_, platform) => callback(platform)),
  onMeetingEnded: (callback) => ipcRenderer.on('meeting-ended', callback),
  sendMicStatus: (isActive) => ipcRenderer.send('mic-status', isActive)
});
