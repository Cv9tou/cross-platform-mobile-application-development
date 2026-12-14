// Babel для Reanimated 4: плагін worklets має стояти останнім у списку.
// Налаштування збірки вже готове, змінювати його не потрібно.
module.exports = function (api) {
  api.cache(true)
  return {
    presets: ['babel-preset-expo'],
    plugins: ['react-native-worklets/plugin'],
  }
}
