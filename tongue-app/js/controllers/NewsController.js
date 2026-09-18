/**
 * Controller class to orchestrate API, Model, and View.
 */
export default class NewsController {
  constructor(api, model, view, i18nService) {
    this.api = api;
    this.model = model;
    this.view = view;
    this.i18nService = i18nService;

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
      console.log('[NewsController] Top story IDs received:', ids);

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
      while (collectedStories.length < storiesToDisplay && this.model.hasMoreStories()) {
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
        const stories = await Promise.all(storyPromises);
        console.log('[NewsController] Raw stories fetched:', stories);

        // 4. Filter for valid stories (not null, correct type, has URL and title)
        const validStories = stories.filter(story => story && story.type === 'story' && story.url && story.title);
        console.log('[NewsController] Valid stories after filter:', validStories);

        // Add valid stories to our collection
        if (validStories.length > 0) {
          collectedStories.push(...validStories);
        }
      }

      // We might have collected more than needed, so we only take what we need.
      const storiesForThisBatch = collectedStories.slice(0, storiesToDisplay);

      // Assign a category to each story before adding to model
      const categories = ['AI', 'Cybersecurity', 'Web Dev', 'Hardware', 'Software', 'Startup', 'Gadgets'];
      const storiesWithCategory = storiesForThisBatch.map(story => {
        return { ...story, category: categories[Math.floor(Math.random() * categories.length)] };
      });

      console.log('[NewsController] Stories ready for render:', storiesWithCategory);

      // 5. Update model and view with the collected stories
      if (storiesWithCategory.length > 0) {
        this.model.addStories(storiesWithCategory);
        this.view.renderStories(storiesWithCategory);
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
    this.view.clearStories();
    this.view.toggleNoResults(false);

    const lowerQuery = query.toLowerCase().trim();

    if (!lowerQuery) {
      // Re-render all loaded stories
      this.view.renderStories(this.model.stories);
      this.view.toggleLoadMoreButton(this.model.hasMoreStories());
      return;
    }

    // Hide load more during search
    this.view.toggleLoadMoreButton(false);

    const filtered = this.model.stories.filter(s =>
      s && s.title && s.title.toLowerCase().includes(lowerQuery)
    );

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

    let storiesToRender;

    if (category === 'all') {
      storiesToRender = this.model.stories;
      this.view.toggleLoadMoreButton(this.model.hasMoreStories());
    } else {
      storiesToRender = this.model.stories.filter(s => s && s.category === category);
      // Hide "Load More" when a filter is active, as it would load non-filtered items
      this.view.toggleLoadMoreButton(false);
    }

    this.view.renderStories(storiesToRender);
    if (storiesToRender.length === 0) this.view.toggleNoResults(true);
  }

  /**
   * Initializes event listeners related to i18n.
   * When language changes, re-renders the currently displayed stories.
   */
  _initI18nEventListeners() {
    document.addEventListener('languageChange', () => {
      this.view.clearStories();
      this.view.renderStories(this.model.stories); // Re-render all stories with new language
    });
  }
}
