// Learn more https://docs.expo.dev/guides/customizing-metro
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(projectRoot);

// Watch all files in the monorepo
config.watchFolders = [workspaceRoot];

// Let Metro know where to resolve packages and in what order
// For pnpm workspaces, prioritize local node_modules first
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

// Enable symlink resolution for pnpm (if available)
// This helps Metro resolve packages in pnpm workspaces
if (config.resolver.unstable_enableSymlinks !== undefined) {
  config.resolver.unstable_enableSymlinks = true;
}

// Additional resolver configuration for pnpm
config.resolver.resolverMainFields = ['react-native', 'browser', 'main'];

// Ensure all packages are resolved correctly
config.resolver.sourceExts = [
  ...(config.resolver.sourceExts || []),
  'tsx',
  'ts',
];

// Ensure native modules are resolved correctly
config.resolver.platforms = ['ios', 'android', 'native', 'web'];

module.exports = config;
