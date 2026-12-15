// Babel: плагін worklets для Reanimated 4 має стояти останнім, а
// inline-import вшиває вміст .sql-файлів у бандл — без нього міграції drizzle
// не доїдуть до застосунку. Це єдине місце курсу, де збірку налаштовуємо
// руками, і саме тому воно дано готовим.
module.exports = function (api) {
  api.cache(true)
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      ['inline-import', { extensions: ['.sql'] }],
      'react-native-worklets/plugin',
    ],
  }
}
