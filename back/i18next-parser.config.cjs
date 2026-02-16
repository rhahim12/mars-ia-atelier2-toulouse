module.exports = {
  locales: ['fr', 'en'],
  output: 'locales/$LOCALE.json', // Les fichiers iront dans ./back/locales/
  input: [
    'src/**/*.js',
    'routes/**/*.js',
    'controllers/**/*.js',
    'bin/www',
  ],
  func: {
    list: ['t', 'i18next.t', 'i18n.t', 'req.t'],
  },
  defaultValue: (lng, ns, key) => (lng === 'fr' ? key : '__TODO__'),
  keySeparator: false, // Plus simple pour utiliser des phrases entières comme clés
  namespaceSeparator: false,
};
