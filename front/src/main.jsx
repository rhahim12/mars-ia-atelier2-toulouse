import React from 'react';
import { createRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import App from './App.jsx';
import i18n from './i18n';
import './styles.css';
import { Toaster } from "react-hot-toast";

const root = document.getElementById('root');

createRoot(root).render(
  <React.StrictMode>
    <I18nextProvider i18n={i18n}>
      <App />
      <Toaster position="top-right" />
    </I18nextProvider>
  </React.StrictMode>
);
