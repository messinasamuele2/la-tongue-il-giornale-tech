import axios from 'axios';

/**
 * Repository class that handles all interactions with the Hacker News API.
 */
export default class HackerNewsAPI {
  constructor() {
    this.baseUrl = 'https://hacker-news.firebaseio.com/v0';
  }

  /**
   * Fetches the latest story IDs.
   * @returns {Promise<number[]>} Array of story IDs.
   */
  async getTopStoriesIds() {
    try {
      const response = await axios.get(`${this.baseUrl}/newstories.json`);
      return response.data || [];
    } catch (error) {
      console.error('Error fetching new stories ids:', error);
      throw new Error('Failed to fetch story IDs.');
    }
  }

  /**
   * Fetches details for a specific story ID.
   * @param {number} id The ID of the story.
   * @returns {Promise<Object>} Story object.
   */
  async getStoryDetails(id) {
    try {
      const response = await axios.get(`${this.baseUrl}/item/${id}.json`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching details for story ${id}:`, error);
      throw new Error(`Failed to fetch story ${id}.`);
    }
  }
}
