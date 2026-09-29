import en from '../../locales/en.js';
import it from '../../locales/it.js';
import es from '../../locales/es.js';
import fr from '../../locales/fr.js';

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

	_getInitialLanguage() {
		const storedLang = localStorage.getItem(LOCAL_STORAGE_LANG_KEY);
		if (storedLang && this.locales[storedLang]) return storedLang;

		const browserLang = navigator.language.split('-')[0];
		return this.locales[browserLang] ? browserLang : DEFAULT_LANGUAGE;
	}

	setLanguage(langCode) {
		if (!this.locales[langCode]) return;

		this.currentLanguage = langCode;
		localStorage.setItem(LOCAL_STORAGE_LANG_KEY, langCode);
		document.dispatchEvent(new CustomEvent('languageChange', { detail: langCode }));
	}

	getLanguage() {
		return this.currentLanguage;
	}

	translate(key, placeholders = {}) {
		let translation = this._getNestedTranslation(this.locales[this.currentLanguage], key)
			?? this._getNestedTranslation(this.locales[DEFAULT_LANGUAGE], key);

		if (translation === undefined) return key;

		for (const placeholderKey in placeholders) {
			if (Object.prototype.hasOwnProperty.call(placeholders, placeholderKey)) {
				const regex = new RegExp(`{${placeholderKey}}`, 'g');
				translation = translation.replace(regex, placeholders[placeholderKey]);
			}
		}

		return translation;
	}

	_getNestedTranslation(localeObject, key) {
		return key.split('.').reduce((acc, part) => acc && acc[part], localeObject);
	}

	applyTranslations() {
		document.querySelectorAll('[data-i18n]').forEach(element => {
			const key = element.dataset.i18n;
			if (!key) return;

			const translation = this.translate(key);
			if (element.dataset.i18nPlaceholder === 'true') {
				element.placeholder = translation;
			} else if (element.dataset.i18nTitle === 'true') {
				element.title = translation;
			} else {
				element.textContent = translation;
			}
		});
	}
}
