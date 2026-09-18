/**
 * Model class to manage application state (data).
 */
export default class NewsModel {
  constructor() {
    this.allStoryIds = [];
    this.stories = [];
    this.nextIdIndex = 0; // Pointer to the next ID to fetch from allStoryIds
    this.itemsPerPage = 10;
    this.storyCache = new Map(); // Cache for story details
    this.activeFilter = 'all'; // 'all' or a specific category
  }

  /**
   * Sets the full list of story IDs retrieved from the API.
   * @param {number[]} ids Array of story IDs.
   */
  setAllStoryIds(ids) {
    this.allStoryIds = ids;
    this.nextIdIndex = 0; // Reset index
  }

  /**
   * Retrieves a batch of IDs to fetch.
   * This method also advances the internal pointer.
   * @returns {number[]} Array of story IDs for the next page.
   */
  getNextPageIds() {
    const idsToFetch = this.allStoryIds.slice(this.nextIdIndex, this.nextIdIndex + this.itemsPerPage);
    this.nextIdIndex += idsToFetch.length; // Advance the pointer by the number of IDs actually taken
    return idsToFetch;
  }

  /**
   * This method is no longer needed as getNextPageIds advances the pointer.
   * It's commented out to reflect its removal from the logic.
   */
  // incrementPage() {
  //   this.currentPage++;
  // }

  /**
   * Adds newly fetched stories to the model's state.
   * @param {Object[]} newStories 
   */
  addStories(newStories) {
    this.stories = [...this.stories, ...newStories];
  }

  /**
   * Checks if there are more stories to load.
   * @returns {boolean}
   */
  hasMoreStories() {
    return this.nextIdIndex < this.allStoryIds.length;
  }

  /**
   * Retrieves a story from the cache by its ID.
   * @param {number} id The ID of the story.
   * @returns {Object|undefined} The cached story object, or undefined if not found.
   */
  getStoryFromCache(id) {
    return this.storyCache.get(id);
  }

  /**
   * Adds a story to the cache.
   * @param {Object} story The story object to cache.
   */
  addStoryToCache(story) {
    if (story && story.id) {
      this.storyCache.set(story.id, story);
    }
  }
}
