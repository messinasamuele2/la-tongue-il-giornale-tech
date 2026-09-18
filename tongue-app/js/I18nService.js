import en from '../locales/en.js';
import it from '../locales/it.js';
import es from '../locales/es.js';
import fr from '../locales/fr.js';

const LOCAL_STORAGE_LANG_KEY = 'app_language';
const DEFAULT_LANGUAGE = 'en';

/**
 * Service for internationalization (i18n).
 * Manages language state, retrieves translations, and handles fallbacks.
 */
export default class I18nService {
    constructor() {
        this.locales = { en, it, es, fr };
        this.currentLanguage = this._getInitialLanguage();
    }

    /**
     * Determines the initial language based on localStorage, navigator.language, or default.
     * @returns {string} The initial language code.
     */
    _getInitialLanguage() {
        const storedLang = localStorage.getItem(LOCAL_STORAGE_LANG_KEY);
        if (storedLang && this.locales[storedLang]) {
            return storedLang;
        }

        const browserLang = navigator.language.split('-')[0]; // e.g., "en-US" -> "en"
        if (this.locales[browserLang]) {
            return browserLang;
        }

        return DEFAULT_LANGUAGE;
    }

    /**
     * Sets the application language.
     * @param {string} langCode The language code (e.g., 'en', 'it').
     */
    setLanguage(langCode) {
        if (this.locales[langCode]) {
            this.currentLanguage = langCode;
            localStorage.setItem(LOCAL_STORAGE_LANG_KEY, langCode);
            // Dispatch a custom event so other parts of the app can react
            document.dispatchEvent(new CustomEvent('languageChange', { detail: langCode }));
        } else {
            console.warn(`Language '${langCode}' not supported. Falling back to '${this.currentLanguage}'.`);
        }
    }

    /**
     * Gets the current application language.
     * @returns {string} The current language code.
     */
    getLanguage() {
        return this.currentLanguage;
    }

    /**
     * Translates a given key into the current language.
     * Supports nested keys (e.g., 'header.title').
     * Falls back to English if the key is not found in the current language.
     *
     * @param {string} key The translation key.
     * @param {Object} [placeholders={}] Optional object with placeholders to replace in the translation string.
     * @returns {string} The translated string.
     */
    translate(key, placeholders = {}) {
        let translation = this._getNestedTranslation(this.locales[this.currentLanguage], key);

        if (translation === undefined) {
            // Fallback to default language (English)
            translation = this._getNestedTranslation(this.locales[DEFAULT_LANGUAGE], key);
            if (translation === undefined) {
                console.warn(`Translation key '${key}' not found in '${this.currentLanguage}' or default '${DEFAULT_LANGUAGE}'.`);
                return key; // Return the key itself if no translation is found
            }
        }

        // Replace placeholders
        for (const placeholderKey in placeholders) {
            if (Object.prototype.hasOwnProperty.call(placeholders, placeholderKey)) {
                const regex = new RegExp(`{${placeholderKey}}`, 'g');
                translation = translation.replace(regex, placeholders[placeholderKey]);
            }
        }

        return translation;
    }

    /**
     * Recursively gets a nested translation value from a locale object.
     * @param {Object} localeObject The locale dictionary.
     * @param {string} key The dot-separated key.
     * @returns {string|undefined} The translation string or undefined if not found.
     */
    _getNestedTranslation(localeObject, key) {
        return key.split('.').reduce((acc, part) => acc && acc[part], localeObject);
    }

    /**
     * Applies translations to all DOM elements with `data-i18n` attributes.
     * Handles textContent, title, and placeholder attributes.
     */
    applyTranslations() {
        const elements = document.querySelectorAll('[data-i18n]');
        elements.forEach(el => {
            const key = el.dataset.i18n;
            if (!key) return;

            const translation = this.translate(key);

            if (el.dataset.i18nPlaceholder === 'true') {
                el.placeholder = translation;
            } else if (el.dataset.i18nTitle === 'true') {
                el.title = translation;
            } else {
                el.textContent = translation;
            }
        });
    }
}