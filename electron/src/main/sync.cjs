// Sync: placeholder for cross-device sync (phase 4).
// Real sync would use a cloud service (Firebase, Supabase, or self-hosted).
// For now, this is a stub that logs sync attempts.

const { ipcMain } = require("electron");

let lastSync = null;

function setupSyncHandlers() {
  ipcMain.handle("sync:push", async () => {
    // Would upload library, favourites, settings to cloud.
    lastSync = Date.now();
    return { ok: true, lastSync };
  });

  ipcMain.handle("sync:pull", async () => {
    // Would download library, favourites, settings from cloud.
    return { ok: true, lastSync };
  });

  ipcMain.handle("sync:status", async () => {
    return { lastSync };
  });
}

module.exports = { setupSyncHandlers };