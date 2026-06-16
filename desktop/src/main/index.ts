import { app, BrowserWindow, ipcMain, screen } from "electron";
import { join } from "node:path";

let controlWindow: BrowserWindow | null = null;
let outputWindow: BrowserWindow | null = null;
let currentContent: unknown = { kind: "blank" };

function notifyOutputState(isOpen: boolean) {
  controlWindow?.webContents.send("projection:output-state", isOpen);
}

function createWindow() {
  controlWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  controlWindow.webContents.on("did-fail-load", (_event, code, description, url) => {
    console.error(`Renderer failed to load ${url}: ${code} ${description}`);
  });
  controlWindow.webContents.on("render-process-gone", (_event, details) => {
    console.error("Renderer process ended", details);
  });
  if (process.env.ELECTRON_RENDERER_URL) {
    void controlWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    void controlWindow.loadFile(join(__dirname, "../renderer/index.html"));
  }
}

function openOutputWindow(displayId?: number) {
  const displays = screen.getAllDisplays();
  const target = displays.find((display) => display.id === displayId) ?? displays[1] ?? displays[0];

  if (outputWindow && !outputWindow.isDestroyed()) {
    outputWindow.focus();
    return;
  }

  outputWindow = new BrowserWindow({
    ...target.bounds,
    frame: false,
    fullscreen: true,
    backgroundColor: "#000000",
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const outputUrl = process.env.ELECTRON_RENDERER_URL
    ? `${process.env.ELECTRON_RENDERER_URL}#output`
    : `file://${join(__dirname, "../renderer/index.html")}#output`;
  void outputWindow.loadURL(outputUrl);
  outputWindow.webContents.on("did-finish-load", () => {
    outputWindow?.webContents.send("projection:content", currentContent);
    notifyOutputState(true);
  });
  outputWindow.on("closed", () => {
    outputWindow = null;
    notifyOutputState(false);
  });
}

function closeOutputWindow() {
  if (outputWindow && !outputWindow.isDestroyed()) outputWindow.close();
}

app.whenReady().then(() => {
  ipcMain.handle("displays:list", () => {
    const primaryId = screen.getPrimaryDisplay().id;
    return screen.getAllDisplays().map(({ id, label, bounds }) => ({
      id,
      label,
      bounds,
      primary: id === primaryId,
    }));
  });
  ipcMain.on("projection:open-output", (_event, displayId?: number) => openOutputWindow(displayId));
  ipcMain.on("projection:close-output", closeOutputWindow);
  ipcMain.handle("projection:is-output-open", () => Boolean(outputWindow && !outputWindow.isDestroyed()));
  ipcMain.on("projection:content", (_event, content) => {
    currentContent = content;
    outputWindow?.webContents.send("projection:content", content);
  });

  createWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
