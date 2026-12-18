const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');
const config = getDefaultConfig(__dirname);
const workspaceRoot = path.resolve(__dirname, '..');
config.watchFolders = [workspaceRoot];
config.resolver.nodeModulesPaths = [path.resolve(__dirname, 'node_modules'), path.resolve(workspaceRoot, 'node_modules')];
const asyncStorageEntry = path.join(__dirname, 'node_modules', '@react-native-async-storage', 'async-storage', 'lib', 'module', 'index.js');
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === '@react-native-async-storage/async-storage') {
    return context.resolveRequest(context, asyncStorageEntry, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};
module.exports = config;
