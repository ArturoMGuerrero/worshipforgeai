import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("worshipforge", {
  listDisplays: () => ipcRenderer.invoke("displays:list"),
  openOutput: (displayId?: number) => ipcRenderer.send("projection:open-output", displayId),
  closeOutput: () => ipcRenderer.send("projection:close-output"),
  isOutputOpen: () => ipcRenderer.invoke("projection:is-output-open"),
  onOutputState: (listener: (isOpen: boolean) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, isOpen: boolean) => listener(isOpen);
    ipcRenderer.on("projection:output-state", handler);
    return () => ipcRenderer.removeListener("projection:output-state", handler);
  },
  project: (content: unknown) => ipcRenderer.send("projection:content", content),
  onProjection: (listener: (content: unknown) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, content: unknown) => listener(content);
    ipcRenderer.on("projection:content", handler);
    return () => ipcRenderer.removeListener("projection:content", handler);
  },
});
