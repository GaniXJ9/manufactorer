import i18n from "../../i18n";
import { languages as interfaceLanguages, normalizeLanguage } from "../../i18n/languages";
import { getLanguages } from "../api/languages";
import { updateProfile } from "../api/profile";

let snapshot = { languages: [], isLoading: true, loadError: false, isSaving: false, saveError: false };
let languagesRequest = null;
let preferenceInitialized = false;
const listeners = new Set();

const setState = (next) => {
  snapshot = { ...snapshot, ...next };
  listeners.forEach((listener) => listener());
};

export const getLanguagePreferenceSnapshot = () => snapshot;
export const subscribeLanguagePreference = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function initializeLanguagePreference(language) {
  if (preferenceInitialized || !language) return;
  preferenceInitialized = true;
  const code = normalizeLanguage(language);
  if (!snapshot.languages.length || snapshot.languages.some((item) => item.code === code)) {
    i18n.changeLanguage(code);
  }
}

export function loadLanguageOptions() {
  if (languagesRequest) return languagesRequest;
  if (snapshot.languages.length) return Promise.resolve();

  setState({ isLoading: true, loadError: false });
  languagesRequest = getLanguages()
    .then(({ data }) => {
      const languages = interfaceLanguages.flatMap(({ value, label }) => {
        const available = data.results.find(({ code }) => {
          const language = String(code).toLowerCase().split(/[-_]/)[0];
          return (language === "kz" ? "kk" : language) === value;
        });
        return available ? [{ code: value, apiCode: available.code, label }] : [];
      });
      if (!languages.length) throw new Error("No supported languages available");
      setState({ languages });
      if (!languages.some(({ code }) => code === normalizeLanguage(i18n.resolvedLanguage))) {
        return i18n.changeLanguage(languages[0].code);
      }
    })
    .catch(() => setState({ loadError: true }))
    .finally(() => {
      languagesRequest = null;
      setState({ isLoading: false });
    });
  return languagesRequest;
}

export async function changePreferredLanguage(value) {
  if (snapshot.isSaving) return;
  const language = snapshot.languages.find(({ code }) => code === normalizeLanguage(value));
  if (!language) return;

  preferenceInitialized = true;
  setState({ isSaving: true, saveError: false });
  try {
    await i18n.changeLanguage(language.code);
    await updateProfile({ language: language.apiCode });
  } catch {
    setState({ saveError: true });
  } finally {
    setState({ isSaving: false });
  }
}
