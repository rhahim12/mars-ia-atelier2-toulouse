import path from 'path';
import { fileURLToPath } from 'url';
import i18next from 'i18next';
import i18nextMiddleware from 'i18next-http-middleware';
import Backend from 'i18next-fs-backend';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

i18next
  .use(Backend)
  .use(i18nextMiddleware.LanguageDetector)
  .init({
    fallbackLng: 'fr', // Si l'anglais manque, on affiche le français
    supportedLngs: ['fr', 'en'],
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    backend: { loadPath: path.join(__dirname, '..', '..', 'locales', '{{lng}}.json') },
  });

export default i18next;
