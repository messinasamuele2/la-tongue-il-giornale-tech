import HackerNewsAPI from './api/HackerNewsAPI';
import NewsModel from './models/NewsModel';
import NewsView from './views/NewsView';
import NewsController from './controllers/NewsController';
import I18nService from './services/I18nService';

document.addEventListener('DOMContentLoaded', () => {
  const api = new HackerNewsAPI();
  const model = new NewsModel();
  const view = new NewsView();
  const i18nService = new I18nService();

  // Set i18nService in view
  view.setI18nService(i18nService);

  // Initialize Controller, passing the i18nService
  const controller = new NewsController(api, model, view, i18nService);

  // Apply initial translations
  i18nService.applyTranslations();
  view.updateCategoryFilterLabels();
  view.updateDateDisplay();

  // Set initial language in the selector
  view.languageSelect.value = i18nService.getLanguage();

  // Bind language change event
  view.bindLanguageChange((lang) => i18nService.setLanguage(lang));

  // Start the application
  controller.init();
});
