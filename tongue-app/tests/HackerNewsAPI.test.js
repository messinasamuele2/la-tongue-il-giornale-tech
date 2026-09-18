import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';
import HackerNewsAPI from '../js/api/HackerNewsAPI';

// Mock axios
vi.mock('axios');

describe('HackerNewsAPI', () => {
  let api;

  beforeEach(() => {
    api = new HackerNewsAPI();
    vi.clearAllMocks();
  });

  it('should fetch top stories ids correctly', async () => {
    const mockIds = [111, 222, 333];
    axios.get.mockResolvedValueOnce({ data: mockIds });

    const ids = await api.getTopStoriesIds();

    expect(axios.get).toHaveBeenCalledWith('https://hacker-news.firebaseio.com/v0/newstories.json');
    expect(ids).toEqual(mockIds);
  });

  it('should fetch story details correctly', async () => {
    const mockStory = { id: 123, title: 'Test Story', url: 'http://test.com' };
    axios.get.mockResolvedValueOnce({ data: mockStory });

    const story = await api.getStoryDetails(123);

    expect(axios.get).toHaveBeenCalledWith('https://hacker-news.firebaseio.com/v0/item/123.json');
    expect(story).toEqual(mockStory);
  });

  it('should handle errors when fetching ids', async () => {
    axios.get.mockRejectedValueOnce(new Error('Network error'));

    await expect(api.getTopStoriesIds()).rejects.toThrow('Failed to fetch story IDs.');
  });
});
