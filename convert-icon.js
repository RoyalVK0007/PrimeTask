const fs = require('fs');
const path = require('path');

// Simple icon converter using canvas (if available) or instructions
console.log('Icon Conversion Required:');
console.log('');
console.log('Current: assets/icon.jpeg');
console.log('Needed for builds:');
console.log('- assets/icon.ico (Windows) - 256x256');
console.log('- assets/icon.icns (macOS) - 512x512'); 
console.log('- assets/icon.png (Linux) - 512x512');
console.log('');
console.log('Quick fix: Rename icon.jpeg to icon.png and use online converters:');
console.log('1. Windows .ico: https://convertio.co/png-ico/');
console.log('2. macOS .icns: https://convertio.co/png-icns/');
console.log('');

// Check if icon.jpeg exists and rename to icon.png
const jpegPath = path.join(__dirname, 'assets', 'icon.jpeg');
const pngPath = path.join(__dirname, 'assets', 'icon.png');

if (fs.existsSync(jpegPath) && !fs.existsSync(pngPath)) {
    fs.copyFileSync(jpegPath, pngPath);
    console.log('✅ Copied icon.jpeg to icon.png');
} else if (fs.existsSync(pngPath)) {
    console.log('✅ icon.png already exists');
} else {
    console.log('❌ No icon found in assets/');
}