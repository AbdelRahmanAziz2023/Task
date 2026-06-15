module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      'module:@react-native/babel-preset',
      'nativewind/babel',
    ],
    // No plugins needed for NativeWind v4
  };
};
