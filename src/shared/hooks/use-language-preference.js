import { useEffect, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { normalizeLanguage } from "../../i18n/languages";
import {
  changePreferredLanguage,
  getLanguagePreferenceSnapshot,
  loadLanguageOptions,
  subscribeLanguagePreference,
} from "../helpers/language-preference";

export function useLanguagePreference() {
  const { i18n } = useTranslation();
  const state = useSyncExternalStore(subscribeLanguagePreference, getLanguagePreferenceSnapshot);

  useEffect(() => {
    loadLanguageOptions();
  }, []);

  return {
    ...state,
    currentLanguage: normalizeLanguage(i18n.resolvedLanguage),
    changeLanguage: changePreferredLanguage,
    retryLoading: loadLanguageOptions,
  };
}
