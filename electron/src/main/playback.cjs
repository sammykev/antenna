// Playback: embed mpv via mpv.js (WebAssembly mpv, runs in Electron's renderer).
// Alternative: use native mpv via child process + JSON IPC (phase 3, better performance).
// For phase 2, we'll use a simple HTML5 video element that the renderer controls, and
// rely on the OS's built-in codecs (which handle MPEG-TS on Windows via Media Foundation).
// If that doesn't work, we fall back to spawning mpv.exe (bundled or system) in phase 3.

const { ipcMain, BrowserWindow } = require("electron");

let currentUrl = null;
let paused = false;

function setupPlaybackHandlers(getWindow) {
  ipcMain.handle("playback:load", async (event, url) => {
    currentUrl = url;
    paused = false;
    return { url, paused };
  });

  ipcMain.handle("playback:play", async () => {
    paused = false;
    return { paused };
  });

  ipcMain.handle("playback:pause", async () => {
    paused = true;
    return { paused };
  });

  ipcMain.handle("playback:stop", async () => {
    currentUrl = null;
    paused = false;
    return { url: null, paused };
  });

  ipcMain.handle("playback:seek", async (event, seconds) => {
    // Renderer handles seeking via video.currentTime.
    return { seconds };
  });

  ipcMain.handle("playback:volume", async (event, level) => {
    // Renderer handles volume via video.volume.
    return { level };
  });
}

module.exports = { setupPlaybackHandlers };