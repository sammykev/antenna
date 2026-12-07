// Minimal bridge. Playback (mpv) and library APIs are added in phase 2.
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("antenna", {
  platform: process.platform,
  versions: { electron: process.versions.electron, chrome: process.versions.chrome },
});