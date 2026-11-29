const { withGradleProperties } = require('@expo/config-plugins');

function setProperty(modResults, key, value) {
  const item = modResults.find((item) => item.type === 'property' && item.key === key);
  if (item) {
    item.value = value;
  } else {
    modResults.push({ type: 'property', key, value });
  }
}

/**
 * Expo Config Plugin to optimize Android APK size for BharatBazaar
 * 1. Restrict architectures to standard physical Android devices (arm64-v8a, armeabi-v7a)
 * 2. Enable legacy packaging (Deflate compression on native libraries in APK)
 * 3. Enable R8 code minification (shrinks classes.dex)
 * 4. Enable resource shrinking (removes unused drawables & layouts)
 * 5. Enable bundle compression
 */
module.exports = function withOptimizations(config) {
  return withGradleProperties(config, (config) => {
    // Only package ARM architectures (eliminates ~37MB of unused x86/x86_64 desktop emulator binaries)
    setProperty(config.modResults, 'reactNativeArchitectures', 'arm64-v8a,armeabi-v7a');
    // Enable Deflate compression for .so files in APK (saves ~43MB)
    setProperty(config.modResults, 'expo.useLegacyPackaging', 'true');
    // Enable R8 / ProGuard code shrinking
    setProperty(config.modResults, 'android.enableMinifyInReleaseBuilds', 'true');
    // Enable resource shrinking
    setProperty(config.modResults, 'android.enableShrinkResourcesInReleaseBuilds', 'true');
    // Enable JS bundle compression
    setProperty(config.modResults, 'android.enableBundleCompression', 'true');
    // Enable PNG crunching
    setProperty(config.modResults, 'android.enablePngCrunchInReleaseBuilds', 'true');
    return config;
  });
};
