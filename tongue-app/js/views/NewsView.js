import { format } from 'date-fns';
import { enUS, it, es, fr } from 'date-fns/locale';

/**
 * View class to handle all DOM manipulation.
 */
export default class NewsView {
  constructor() {
    this.container = document.getElementById('news-container');
    this.btnLoadMore = document.getElementById('btn-load-more');
    this.searchInput = document.getElementById('search-input');
    this.noResults = document.getElementById('no-results');
    this.categoryFiltersContainer = document.getElementById('category-filters');
    this.activeFilterLabel = document.getElementById('active-filter-label');
    this.languageSelect = document.getElementById('language-select');
    this.currentDateElement = document.getElementById('current-date');

    this.dateFnsLocales = {
      'en': enUS, 'it': it, 'es': es, 'fr': fr
    };

    // AI Summary Modal
    this.i18nService = null; // Will be set by controller/main
    this.summaryModal = document.getElementById('ai-summary-modal');
    this.summaryModalContent = document.getElementById('ai-summary-content');
    this.hoverTimeout = null;

    if (!this.container) {
      console.error('NewsView: container #news-container non trovato nel DOM.');
    }

    this._initEventListeners();
  }

  _ensureContainer() {
    return Boolean(this.container);
  }

  setI18nService(service) {
    this.i18nService = service;
  }

  bindSearch(handler) {
    this.searchInput.addEventListener('input', (e) => {
      handler(e.target.value);
    });
  }

  bindCategoryFilter(handler) {
    this.categoryFiltersContainer.addEventListener('click', e => {
      e.preventDefault();
      const filterLink = e.target.closest('.category-filter');
      if (filterLink) {
        // Update active class
        this.categoryFiltersContainer.querySelector('.active').classList.remove('active');
        filterLink.classList.add('active');

        // Update dropdown button text
        this.activeFilterLabel.textContent = filterLink.textContent;

        const category = filterLink.dataset.category;
        handler(category);
      }
    });
  }

  bindLanguageChange(handler) {
    this.languageSelect.addEventListener('change', (e) => {
      handler(e.target.value);
    });
  }

  _getCategoryTranslationKey(category) {
    return category === 'all'
      ? 'newsSection.allNews'
      : `newsSection.${category.replace(/\s/g, '').toLowerCase()}`;
  }

  clearStories() {
    if (!this._ensureContainer()) return;
    this.container.innerHTML = '';
  }

  toggleNoResults(show) {
    if (show) {
      this.noResults.classList.remove('hidden');
    } else {
      this.noResults.classList.add('hidden');
    }
  }

  /**
   * Binds the load more button to the provided handler function.
   * @param {Function} handler 
   */
  bindLoadMore(handler) {
    this.btnLoadMore.addEventListener('click', handler);
  }

  /**
   * Shows the loading indicator.
   */
  showLoader() {
    if (!this._ensureContainer()) return;

    this.btnLoadMore.classList.add('hidden');

    const existingLoader = this.container.querySelector('.loader-container');
    if (existingLoader) existingLoader.remove();

    const loader = document.createElement('div');
    loader.className = 'loader-container';
    loader.innerHTML = `
      <div class="spinner" aria-hidden="true"></div>
      <span>Caricamento notizie in corso...</span>
    `;

    this.container.appendChild(loader);
  }

  /**
   * Hides the loading indicator.
   */
  hideLoader() {
    if (!this._ensureContainer()) return;

    const loader = this.container.querySelector('.loader-container');
    if (loader) loader.remove();
  }

  /**
   * Updates the visibility of the "Load More" button.
   * @param {boolean} show 
   */
  toggleLoadMoreButton(show) {
    if (show) {
      this.btnLoadMore.classList.remove('hidden');
    } else {
      this.btnLoadMore.classList.add('hidden');
    }
  }

  updateCategoryFilterLabels() {
    this.categoryFiltersContainer.querySelectorAll('.category-filter').forEach(filterLink => {
      const categoryKey = filterLink.dataset.category;
      if (categoryKey) {
        filterLink.textContent = this.i18nService.translate(this._getCategoryTranslationKey(categoryKey));
        // Update the active filter label if this is the active one
        if (filterLink.classList.contains('active')) this.activeFilterLabel.textContent = filterLink.textContent;
      }
    });
    this.activeFilterLabel.textContent = this.i18nService.translate(this._getCategoryTranslationKey(this.categoryFiltersContainer.querySelector('.category-filter.active').dataset.category));
  }
  /**
   * Renders a list of stories to the DOM.
   * @param {Object[]} stories 
   */
  renderStories(stories) {
    if (!this._ensureContainer()) return;

    console.log('[NewsView] Rendering stories:', stories?.length ?? 0, stories);

    const fragment = document.createDocumentFragment();

    stories.forEach(story => {
      // Some stories might be null or deleted
      if (!story || !story.url || !story.title) return;

      const card = document.createElement('a');
      card.className = 'news-card';
      card.href = story.url;
      card.target = '_blank';
      card.rel = 'noopener noreferrer';

      // Mock AI Summary
      const mockSummary = `<ul> 
        <li>${this.i18nService.translate('aiSummaryModal.trendAnalysis', { category: story.category })}</li>
        <li>${this.i18nService.translate('aiSummaryModal.marketImpact')}</li>
        <li>${this.i18nService.translate('aiSummaryModal.futureProspetcs')}</li>
      </ul>`;
      card.dataset.summary = mockSummary;

      const dateStr = this.formatDate(story.time);

      const imageUrl = `https://picsum.photos/seed/${story.id}/400/250`; // Random image based on story ID
      let domain = '';
      try {
        if (story.url) {
          const urlObj = new URL(story.url);
          domain = urlObj.hostname.replace('www.', '');
        }
      } catch (e) { /* domain remains empty */ }

      const author = story.by || 'Anonimo';

      // Simple estimated reading time (e.g., 1 minute per 150 words, assuming title is ~10 words)
      const estimatedReadingTime = Math.max(1, Math.ceil((story.title ? story.title.split(' ').length : 0) / 15));

      card.innerHTML = `
        <div class="news-image-placeholder">
          <img src="${imageUrl}" alt="Cover image for ${this.escapeHTML(story.title)}" style="width: 100%; height: 100%; object-fit: cover;">
        </div>
        <span class="news-category-badge">${this.i18nService.translate(this._getCategoryTranslationKey(story.category))}</span>
        <div class="news-meta">
          <span class="news-date">${dateStr}</span>
          ${domain ? `<span class="news-domain">${domain}</span>` : ''}
        </div>
        <h3 class="news-title">${this.escapeHTML(story.title)}</h3>
        <div class="news-metadata">
          <span>Di: <strong>${this.escapeHTML(author)}</strong></span>
          <span>${estimatedReadingTime} ${this.i18nService.translate('storyCard.minRead')}</span>
          <span class="save-icon" data-i18n="storyCard.saveForLater" data-i18n-title="true">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-bookmark"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
          </span>
        </div>
      `;

      fragment.appendChild(card);
    });

    this.container.appendChild(fragment);
  }

  /**
   * Creates and returns a skeleton loader card element.
   * @private
   */
  _createSkeletonCard() {
    const card = document.createElement('div');
    card.className = 'skeleton-card';
    card.innerHTML = `
      <div class="skeleton skeleton-image"></div>
      <div class="skeleton-content">
        <div class="skeleton skeleton-meta"></div>
        <div class="skeleton skeleton-title"></div>
        <div class="skeleton skeleton-footer"></div>
      </div>
    `;
    return card;
  }

  updateDateDisplay() {
    const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    this.currentDateElement.textContent = new Date().toLocaleDateString(this.i18nService.getLanguage(), dateOptions).toUpperCase();
  }

  _initEventListeners() {
    this.container.addEventListener('mouseover', e => {
      const card = e.target.closest('.news-card');
      if (card && card.dataset.summary) {
        clearTimeout(this.hoverTimeout); // Clear any pending hide
        this.showSummaryModal(card.dataset.summary, card);
      }
    });

    this.container.addEventListener('mouseout', e => {
      const card = e.target.closest('.news-card');
      if (card) {
        // Hide with a small delay to allow moving to the modal
        this.hoverTimeout = setTimeout(() => {
          this.hideSummaryModal();
        }, 200);
      }
    });

    // Keep modal open if mouse moves over it
    this.summaryModal.addEventListener('mouseover', () => {
      clearTimeout(this.hoverTimeout);
    });
    this.summaryModal.addEventListener('mouseout', () => {
      this.hoverTimeout = setTimeout(() => {
        this.hideSummaryModal();
      }, 200);
    });

    // Listen for custom languageChange event
    document.addEventListener('languageChange', () => {
      this.i18nService.applyTranslations(); // Apply to static elements
      this.updateCategoryFilterLabels(); // Update category filter texts
      this.updateDateDisplay(); // Update the date
      // Note: Dynamic story content (already rendered cards) needs re-rendering by controller if already loaded
    });
  }

  showSummaryModal(summaryHTML, cardElement) {
    this.summaryModalContent.innerHTML = summaryHTML;
    this.summaryModal.classList.add('visible');

    const cardRect = cardElement.getBoundingClientRect();
    const modalRect = this.summaryModal.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let top = cardRect.bottom + 10;
    let left = cardRect.left;

    // Adjust if modal goes off-screen
    if (left + modalRect.width > viewportWidth - 10) { left = viewportWidth - modalRect.width - 10; }
    if (top + modalRect.height > viewportHeight - 10) { top = cardRect.top - modalRect.height - 10; }

    this.summaryModal.style.left = `${left}px`;
    this.summaryModal.style.top = `${top}px`;
  }

  hideSummaryModal() {
    this.summaryModal.classList.remove('visible');
  }

  /**
   * Displays an error message to the user.
   * @param {string} message 
   */
  showError(message) {
    if (!this._ensureContainer()) return;

    const errorEl = document.createElement('div');
    errorEl.style.color = '#ef4444';
    errorEl.style.padding = '1rem';
    errorEl.style.textAlign = 'center';
    errorEl.style.gridColumn = '1 / -1';
    errorEl.textContent = message;
    this.container.appendChild(errorEl);
  }

  /**
   * Formats a unix timestamp into a readable string.
   * @param {number} unixTimestamp 
   * @returns {string}
   */
  formatDate(unixTimestamp) {
    if (!unixTimestamp) return '';
    try {
      const date = new Date(unixTimestamp * 1000);
      return format(date, "dd MMM yyyy, HH:mm", { locale: this.dateFnsLocales[this.i18nService.getLanguage()] || enUS });
    } catch (e) {
      return '';
    }
  }

  /**
   * Simple HTML escaper to prevent XSS.
   * @param {string} str 
   * @returns {string}
   */
  escapeHTML(str) {
    const div = document.createElement('div');
    div.innerText = str;
    return div.innerHTML;
  }
}
