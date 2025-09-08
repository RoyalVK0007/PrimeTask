const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
    // File operations
    saveFile: (data) => ipcRenderer.invoke('save-file', data),
    loadFile: () => ipcRenderer.invoke('load-file'),
    
    // Menu shortcuts
    onNewTask: (callback) => ipcRenderer.on('new-task', callback),
    onExportTasks: (callback) => ipcRenderer.on('export-tasks', callback),
    onImportTasks: (callback) => ipcRenderer.on('import-tasks', callback),
    onToggleTheme: (callback) => ipcRenderer.on('toggle-theme', callback),
    
    // Platform info
    platform: process.platform,
    
    // Remove listeners
    removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel)
});