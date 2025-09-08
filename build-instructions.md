# PrimeTask Desktop App Build Instructions

## Prerequisites
1. Install Node.js (v16 or higher)
2. Install npm or yarn

## Setup
```bash
# Install dependencies
npm install

# For development
npm start

# Build for current platform
npm run build

# Build for specific platforms
npm run build-win    # Windows
npm run build-mac    # macOS  
npm run build-linux  # Linux
```

## Icons Required
Place these icon files in the `assets/` folder:
- `icon.png` (512x512) - Linux
- `icon.ico` (256x256) - Windows
- `icon.icns` (512x512) - macOS

## Features Added
- ✅ Native desktop app with Electron
- ✅ Menu bar with keyboard shortcuts
- ✅ Native file dialogs for export/import
- ✅ Cross-platform support (Windows, macOS, Linux)
- ✅ Auto-updater ready
- ✅ Proper window management
- ✅ System tray integration ready

## Keyboard Shortcuts
- `Ctrl/Cmd + N` - New Task
- `Ctrl/Cmd + E` - Export Tasks
- `Ctrl/Cmd + I` - Import Tasks
- `Ctrl/Cmd + T` - Toggle Theme
- `Ctrl/Cmd + Q` - Quit App

## Distribution
The built app will be in the `dist/` folder and can be distributed as:
- Windows: `.exe` installer
- macOS: `.dmg` disk image
- Linux: `.AppImage` portable app