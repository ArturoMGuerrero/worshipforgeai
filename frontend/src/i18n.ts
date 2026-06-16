import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  es: {
    translation: {
      appName: "WorshipForge AI",
      navigation: {
        dashboard: "Inicio",
        songs: "Canciones",
        services: "Servicios",
        projection: "Proyección",
        announcements: "Anuncios",
        settings: "Configuración",
      },
    },
  },
  en: {
    translation: {
      appName: "WorshipForge AI",
      navigation: {
        dashboard: "Dashboard",
        songs: "Songs",
        services: "Services",
        projection: "Projection",
        announcements: "Announcements",
        settings: "Settings",
      },
    },
  },
};

void i18n.use(initReactI18next).init({
  resources,
  lng: localStorage.getItem("worshipforge:language") ?? "es",
  fallbackLng: "es",
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
