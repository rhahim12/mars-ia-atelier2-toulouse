import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';

const FrFlag = ({ className }) => (
  <svg viewBox="0 0 900 600" className={className} xmlns="http://www.w3.org/2000/svg">
    <rect width="900" height="600" fill="#ED2939"/>
    <rect width="600" height="600" fill="#fff"/>
    <rect width="300" height="600" fill="#002395"/>
  </svg>
);

const EnFlag = ({ className }) => (
  <svg viewBox="0 0 60 30" className={className} xmlns="http://www.w3.org/2000/svg">
    <clipPath id="s">
      <path d="M0,0 v30 h60 v-30 z"/>
    </clipPath>
    <clipPath id="t">
      <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z"/>
    </clipPath>
    <g clipPath="url(#s)">
      <path d="M0,0 v30 h60 v-30 z" fill="#012169"/>
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6"/>
      <path d="M0,0 L60,30 M60,0 L0,30" clipPath="url(#t)" stroke="#C8102E" strokeWidth="4"/>
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10"/>
      <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6"/>
    </g>
  </svg>
);

const LANGS = [
  { code: 'fr', Flag: FrFlag, label: 'Français' },
  { code: 'en', Flag: EnFlag, label: 'English' }
];

export default function LanguageSwitch() {
  const { i18n } = useTranslation();
  const current = (i18n.resolvedLanguage || i18n.language || 'fr').split('-')[0];

  return (
    <div className="fixed right-6 top-6 z-50  flex items-center gap-2 rounded-full border border-white/10 bg-black/40 p-1.5 backdrop-blur-md shadow-lg transition-all hover:bg-black/60 hover:border-white/20 max-[475px]:mr-10">
      {LANGS.map(({ code, Flag, label }) => {
        const isActive = current === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => i18n.changeLanguage(code)}
            className="relative group flex items-center justify-center p-1 rounded-full focus:outline-none focus:ring-2 focus:ring-white/20"
            title={label}
            aria-label={`Switch to ${label}`}
            aria-pressed={isActive}
          >
            {isActive && (
              <motion.div
                layoutId="active-lang-bg"
                className="absolute inset-0 bg-white/10 rounded-full"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
            <div className={`relative transition-transform duration-200 ${isActive ? 'scale-110' : 'scale-90 opacity-60 group-hover:opacity-100 group-hover:scale-100'}`}>
               <Flag className="w-6 h-4 object-cover rounded shadow-sm" />
            </div>
          </button>
        );
      })}
    </div>
  );

}
