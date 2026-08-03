// Learn more https://docs.expo.dev/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

/**
 * Render `.svg` imports as React components (react-native-svg) instead of
 * bundling them as image assets. The celebration screen animates the cloud
 * layers independently, so they have to stay vectors: a rasterised cloud bank
 * would soften as it scales and pans.
 *
 * Metro caches transformer config — restart with `--clear` after editing this.
 */
config.transformer.babelTransformerPath = require.resolve('react-native-svg-transformer/expo');
config.resolver.assetExts = config.resolver.assetExts.filter((ext) => ext !== 'svg');
config.resolver.sourceExts = [...config.resolver.sourceExts, 'svg'];

module.exports = config;
