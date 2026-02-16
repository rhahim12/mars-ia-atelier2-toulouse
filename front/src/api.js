import axios from 'axios';
import i18n from './i18n';

const api = axios.create({
  // VITE_API_TARGET est défini dans ton docker-compose (http://api:3000)
  baseURL: import.meta.env.VITE_API_TARGET,
});

// Automatisation : on dit à axios d'envoyer la langue du navigateur à chaque fois
api.interceptors.request.use((config) => {
  const lang = (i18n.resolvedLanguage || i18n.language || navigator.language || 'fr')
    .split('-')[0];
  config.headers['Accept-Language'] = lang;
  return config;
});

export default api;
