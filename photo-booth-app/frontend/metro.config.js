// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Suppress specific warnings
const originalWarn = console.warn;
console.warn = (...args) => {
  // Suppress the deprecated Constants.platform.ios.model warning
  if (args[0] && args[0].includes && args[0].includes('Constants.platform.ios.model has been deprecated')) {
    return;
  }
  originalWarn.apply(console, args);
};

module.exports = config;