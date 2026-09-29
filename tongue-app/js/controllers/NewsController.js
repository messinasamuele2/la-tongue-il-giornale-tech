/**
 * Controller class to orchestrate API, Model, and View.
 */
export default class NewsController {
  constructor(api, model, view, i18nService) {
    this.api = api;
    this.model = model;
    this.view = view;
    this.i18nService = i18nService;
    this.searchQuery = '';

    // Bind this to the handler so it retains context
    this.handleLoadMore = this.handleLoadMore.bind(this);
    this.view.bindLoadMore(this.handleLoadMore);

    this.handleSearch = this.handleSearch.bind(this);
    this.view.bindSearch(this.handleSearch);

    this.handleCategoryFilter = this.handleCategoryFilter.bind(this);
    this.view.bindCategoryFilter(this.handleCategoryFilter);

    this._initI18nEventListeners();
  }

  /**
   * Initializes the application by fetching the initial story IDs and loading the first page.
   */
  async init() {
    try {
      this.view.showLoader();

      // 1. Fetch ~500 top story IDs
      const ids = await this.api.getTopStoriesIds();
      // 2. Store them in the model
      this.model.setAllStoryIds(ids);

      // 3. Load the first batch
      await this.loadNextBatch({ showLoading: false });
    } catch (error) {
      console.error('[NewsController] init failed:', error);
      this.view.hideLoader();
      this.view.showError(this.i18nService.translate('errors.loadNewsError'));
    }
  }

  /**
   * Orchestrates the loading of the next batch of stories.
   * This version is more robust: it continues fetching IDs in batches
   * until it has collected enough valid stories to display, ensuring a more consistent UX.
   */
  async loadNextBatch(options = {}) {
    const { showLoading = true } = options;

    if (showLoading) {
      this.view.showLoader();
    }

    try {
      const storiesToDisplay = 10;
      let collectedStories = [];

      // Loop until we have enough stories or run out of IDs
      while (
        collectedStories.filter(story =>
          this.model.activeFilter === 'all' || story.category === this.model.activeFilter
        ).length < storiesToDisplay && this.model.hasMoreStories()
      ) {
        // 1. Get the next page of IDs from the model
        const nextIds = this.model.getNextPageIds();
        if (nextIds.length === 0) break; // Stop if no more IDs are available

        // 3. Fetch details for these IDs concurrently, checking cache first
        const storyPromises = nextIds.map(id => {
          const cachedStory = this.model.getStoryFromCache(id);
          if (cachedStory) {
            return Promise.resolve(cachedStory); // Return a resolved promise with cached data
          } else {
            return this.api.getStoryDetails(id).then(story => {
              if (story) this.model.addStoryToCache(story); // Add to cache if successfully fetched
              return story;
            });
          }
        });
        const settledStories = await Promise.allSettled(storyPromises);
        const stories = settledStories
          .filter(result => result.status === 'fulfilled')
          .map(result => result.value);

        // 4. Filter for valid stories (not null, correct type, has URL and title)
        const validStories = stories
          .filter(story => story && story.type === 'story' && story.url && story.title)
          .map(story => ({
            ...story,
            category: this._deriveCategory(story.title)
          }));

        // Add valid stories to our collection
        if (validStories.length > 0) {
          collectedStories.push(...validStories);
        }

        const matchingStories = collectedStories.filter(story =>
          this.model.activeFilter === 'all' || story.category === this.model.activeFilter
        );
        if (matchingStories.length >= storiesToDisplay) break;
      }

      // Under a category filter, keep fetching until enough matching stories are found.
      const storiesForThisBatch = this.model.activeFilter === 'all'
        ? collectedStories.slice(0, storiesToDisplay)
        : collectedStories;

      // 5. Update model and view with the collected stories
      if (storiesForThisBatch.length > 0) {
        this.model.addStories(storiesForThisBatch);
        const storiesToRender = this._filterStories(storiesForThisBatch);
        this.view.renderStories(storiesToRender);
      }

      // 6. Update UI state
      this.view.hideLoader();
      this.view.toggleLoadMoreButton(this.model.hasMoreStories());

      // 7. Final check: if after all this, the main story list is still empty (e.g., first load)
      // and there are no more stories to fetch, show the no results message.
      if (this.model.stories.length === 0 && !this.model.hasMoreStories()) {
        this.view.toggleNoResults(true);
      }

    } catch (error) {
      console.error('[NewsController] loadNextBatch failed:', error);
      this.view.hideLoader();
      this.view.showError(this.i18nService.translate('errors.fetchDetailsError'));
    }
  }

  /**
   * Event handler for the "Load More" button.
   */
  handleLoadMore() {
    this.loadNextBatch();
  }

  /**
   * Event handler for searching.
   * Filters the currently loaded stories by title.
   * @param {string} query 
   */
  handleSearch(query) {
    this.searchQuery = query.toLowerCase().trim();
    this.view.clearStories();
    this.view.toggleNoResults(false);

    const filtered = this._filterStories(this.model.stories);
    this.view.toggleLoadMoreButton(this.searchQuery ? false : this.model.hasMoreStories());

    if (filtered.length === 0) {
      this.view.toggleNoResults(true);
    } else {
      this.view.renderStories(filtered);
    }
  }

  /**
   * Event handler for category filtering.
   * Filters stories based on the selected category.
   * @param {string} category 
   */
  handleCategoryFilter(category) {
    this.view.clearStories();
    this.view.toggleNoResults(false);
    this.model.activeFilter = category; // Store current filter

    const storiesToRender = this._filterStories(this.model.stories);

    // Loading remains available so a filter can find stories beyond the current batch.
    this.view.toggleLoadMoreButton(this.model.hasMoreStories());

    this.view.renderStories(storiesToRender);
    if (storiesToRender.length === 0) this.view.toggleNoResults(true);
  }

  /**
   * Derives a category from the story title. Hacker News does not provide one.
   * @param {string} title
   * @returns {string}
   */
  _deriveCategory(title) {
    const normalizedTitle = title.toLowerCase();
    const categoryKeywords = [
      ['Cybersecurity', /\b(cyber\s?security|security|vulnerabilit(?:y|ies)|breach|malware|ransomware|phishing|exploit|privacy)\b/],
      ['AI', /\b(ai|artificial intelligence|machine learning|deep learning|neural network|llm|gpt|openai|chatbot)\b/],
      ['Web Dev', /\b(web development|frontend|front-end|backend|back-end|javascript|typescript|react|vue|angular|css|html|browser)\b/],
      ['Hardware', /\b(hardware|chip|semiconductor|cpu|gpu|processor|laptop|smartphone|iphone|android|robot)\b/],
      ['Startup', /\b(startup|venture|funding|founder|entrepreneur)\b/],
      ['Gadgets', /\b(gadget|wearable|smartwatch|console|gaming|headphones)\b/],
      ['Software', /\b(software|linux|database|api|github|programming|developer|app|operating system)\b/]
    ];

    const matchingCategory = categoryKeywords.find(([, keywords]) => keywords.test(normalizedTitle));
    return matchingCategory ? matchingCategory[0] : 'Other';
  }

  _filterStories(stories) {
    return stories.filter(story => {
      if (!story) return false;
      const matchesCategory = this.model.activeFilter === 'all' || story.category === this.model.activeFilter;
      const matchesSearch = !this.searchQuery || (story.title && story.title.toLowerCase().includes(this.searchQuery));
      return matchesCategory && matchesSearch;
    });
  }

  /**
   * Initializes event listeners related to i18n.
   * When language changes, re-renders the currently displayed stories.
   */
  _initI18nEventListeners() {
    document.addEventListener('languageChange', () => {
      this.view.clearStories();
      this.view.renderStories(this._filterStories(this.model.stories));
    });
  }
}
