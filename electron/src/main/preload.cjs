// Main-process bridge to renderer. Exposes library and playback APIs.
const { contextBridge, ipcRenderer } = require("electron");
const { Library } = require("./library.cjs");

const library = new Library();
library.load().catch(console.error);

contextBridge.exposeInMainWorld("antenna", {
  platform: process.platform,
  versions: { electron: process.versions.electron, chrome: process.versions.chrome },

  library: {
    addXtreamPlaylist: (name, server, user, pass) => library.addXtreamPlaylist(name, server, user, pass),
    addM3UPlaylist: (name, content) => library.addM3UPlaylist(name, content),
    getLiveChannels: (group) => library.getLiveChannels(group),
    getMovies: () => library.movies,
    getSeries: () => library.series,
    getSeriesInfo: (seriesId, playlistId) => library.getSeriesInfo(seriesId, playlistId),
  },

  playback: {
    // Phase 2: mpv handles playback; renderer sends commands via IPC.
    load: (url) => ipcRenderer.invoke("playback:load", url),
    play: () => ipcRenderer.invoke("playback:play"),
    pause: () => ipcRenderer.invoke("playback:pause"),
    stop: () => ipcRenderer.invoke("playback:stop"),
    seek: (seconds) => ipcRenderer.invoke("playback:seek", seconds),
    volume: (level) => ipcRenderer.invoke("playback:volume", level),
  },
});