import { describe, it, expect, beforeEach } from 'vitest';
import NewsModel from '../js/models/NewsModel';

describe('NewsModel', () => {
  let model;

  beforeEach(() => {
    model = new NewsModel();
  });

  it('should initialize with correct default values', () => {
    expect(model.allStoryIds).toEqual([]);
    expect(model.stories).toEqual([]);
    expect(model.nextIdIndex).toBe(0);
    expect(model.itemsPerPage).toBe(10);
  });

  it('should set all story ids and reset current page', () => {
    const mockIds = [1, 2, 3, 4, 5];
    model.nextIdIndex = 20; // Simulate being on a different position
    model.setAllStoryIds(mockIds);

    expect(model.allStoryIds).toEqual(mockIds);
    expect(model.nextIdIndex).toBe(0);
  });

  it('should calculate the next page ids correctly', () => {
    // Array of 25 ids
    const mockIds = Array.from({ length: 25 }, (_, i) => i + 1);
    model.setAllStoryIds(mockIds);

    // First batch (ids 1 to 10)
    expect(model.getNextPageIds()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(model.nextIdIndex).toBe(10); // Index should have advanced

    // Second batch (ids 11 to 20)
    expect(model.getNextPageIds()).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
    expect(model.nextIdIndex).toBe(20); // Index should have advanced

    // Third batch (ids 21 to 25) - partial batch
    expect(model.getNextPageIds()).toEqual([21, 22, 23, 24, 25]);
    expect(model.nextIdIndex).toBe(25); // Index should have advanced
    
    // Fourth batch (Empty) - no more IDs
    expect(model.getNextPageIds()).toEqual([]);
    expect(model.nextIdIndex).toBe(25); // Index should remain the same
  });

  it('should correctly indicate if there are more stories to load', () => {
    const mockIds = Array.from({ length: 15 }, (_, i) => i + 1);
    model.setAllStoryIds(mockIds);

    // Initial state: nextIdIndex is 0, allStoryIds.length is 15
    expect(model.hasMoreStories()).toBe(true);

    // Fetch first batch (10 items)
    model.getNextPageIds(); // nextIdIndex becomes 10
    expect(model.hasMoreStories()).toBe(true);

    // Fetch second batch (remaining 5 items)
    model.getNextPageIds(); // nextIdIndex becomes 15
    expect(model.hasMoreStories()).toBe(false);

    // Fetch third batch (0 items)
    model.getNextPageIds(); // nextIdIndex remains 15
    expect(model.hasMoreStories()).toBe(false);

    // Test with exactly one full page
    model.setAllStoryIds(Array.from({ length: 10 }, (_, i) => i + 1));
    expect(model.hasMoreStories()).toBe(true);
    model.getNextPageIds(); // nextIdIndex becomes 10
    expect(model.hasMoreStories()).toBe(false);
  });

  it('should add new stories to the state without overriding existing ones', () => {
    model.addStories([{ id: 1, title: 'Story 1' }]);
    expect(model.stories.length).toBe(1);

    model.addStories([{ id: 2, title: 'Story 2' }]);
    expect(model.stories.length).toBe(2);
    expect(model.stories[1].id).toBe(2);
  });
});
