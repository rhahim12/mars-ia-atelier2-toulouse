module.exports = {
  // Extract only source keys in FR; EN is maintained by translate.mjs.
  locales: ['fr'],
  output: 'src/locales/$LOCALE.json',
  input: ['src/**/*.{js,jsx}'],
  func: {
    list: ['t'],
  },
  defaultValue: (lng, ns, key) => key,
  keySeparator: false,
  namespaceSeparator: false,
  keepRemoved: true,
};
