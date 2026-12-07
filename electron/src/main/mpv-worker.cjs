// Native mpv playback via child process + JSON IPC.
// Spawns mpv.exe (or mpv from PATH) with --input-ipc-server for control.
const { spawn } = require("node:child_process");
const { ipcMain } = require("electron");
const net = require("node:net");
const path = require("node:path");

class MpvWorker {
  constructor() {
    this.proc = null;
    this.socket = null;
    this.connected = false;
    this.currentUrl = null;
  }

  findMpv() {
    // Check bundled ffmpeg-static's mpv, then system PATH.
    // For now, assume mpv is in PATH (phase 3.1: bundle mpv binary).
    return "mpv";
  }

  async start() {
    if (this.proc) return;

    const mpvPath = this.findMpv();
    const ipcPath = path.join(process.env.TEMP || "/tmp", `antenna-mpv-${Date.now()}.sock`);

    this.proc = spawn(mpvPath, [
      "--idle",
      "--force-window=no",
      "--vo=null",
      "--ao=wasapi", // Windows audio
      `--input-ipc-server=${ipcPath}`,
      "--input-ipc-client=no",
      "--log-level=warn",
    ], {
      stdio: "ignore",
      detached: false,
    });

    this.proc.on("exit", () => {
      this.proc = null;
      this.socket = null;
      this.connected = false;
    });

    // Wait for IPC socket
    await new Promise((resolve) => setTimeout(resolve, 500));

    this.socket = net.createConnection(ipcPath);
    this.socket.setEncoding("utf8");

    let buffer = "";
    this.socket.on("data", (data) => {
      buffer += data;
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";
      for (const line of lines) {
        if (line.trim()) {
          try {
            const msg = JSON.parse(line);
            if (msg.error === "success") this.connected = true;
          } catch {}
        }
      }
    });

    this.socket.on("connect", () => {
      this.connected = true;
    });

    this.socket.on("error", () => {
      this.connected = false;
    });

    await new Promise((resolve) => setTimeout(resolve, 300));
  }

  async send(cmd) {
    if (!this.socket || !this.connected) {
      await this.start();
    }
    return new Promise((resolve) => {
      if (!this.socket) {
        resolve({ error: "not connected" });
        return;
      }
      const data = JSON.stringify(cmd) + "\n";
      this.socket.write(data);
      setTimeout(() => resolve({ ok: true }), 50);
    });
  }

  async load(url) {
    this.currentUrl = url;
    await this.send({ command: ["loadfile", url, "replace"] });
    return { url, loaded: true };
  }

  async play() {
    await this.send({ command: ["set_property", "pause", false] });
    return { paused: false };
  }

  async pause() {
    await this.send({ command: ["set_property", "pause", true] });
    return { paused: true };
  }

  async stop() {
    await this.send({ command: ["stop"] });
    this.currentUrl = null;
    return { stopped: true };
  }

  async seek(seconds) {
    await this.send({ command: ["seek", seconds, "relative"] });
    return { seeked: seconds };
  }

  async volume(level) {
    await this.send({ command: ["set_property", "volume", Math.round(level * 100)] });
    return { volume: level };
  }

  async shutdown() {
    if (this.socket) this.socket.destroy();
    if (this.proc) this.proc.kill();
    this.proc = null;
    this.socket = null;
    this.connected = false;
  }
}

const worker = new MpvWorker();

function setupMpvHandlers() {
  ipcMain.handle("mpv:load", (event, url) => worker.load(url));
  ipcMain.handle("mpv:play", () => worker.play());
  ipcMain.handle("mpv:pause", () => worker.pause());
  ipcMain.handle("mpv:stop", () => worker.stop());
  ipcMain.handle("mpv:seek", (event, sec) => worker.seek(sec));
  ipcMain.handle("mpv:volume", (event, vol) => worker.volume(vol));

  process.on("exit", () => worker.shutdown());
}

module.exports = { setupMpvHandlers };