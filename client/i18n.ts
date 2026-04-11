// i18n.ts
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Importer les fichiers de traduction
import en from './locales/en.json';
import fr from './locales/fr.json';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      fr: { translation: fr },
    },
    lng: 'fr', // Langue par défaut
    fallbackLng: 'en', // Clés manquantes en FR → EN
    interpolation: {
      escapeValue: false, // React se charge de l'échappement
    },
  });

export default i18n;
