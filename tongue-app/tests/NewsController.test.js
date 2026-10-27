import { describe, expect, it, vi } from 'vitest';
import NewsController, { MAX_FETCH_ATTEMPTS } from '../js/controllers/NewsController';
import NewsModel from '../js/models/NewsModel';

describe('NewsController', () => {
  const createView = () => ({
    bindLoadMore: vi.fn(),
    bindSearch: vi.fn(),
    bindCategoryFilter: vi.fn(),
    showLoader: vi.fn(),
    hideLoader: vi.fn(),
    renderStories: vi.fn(),
    toggleLoadMoreButton: vi.fn(),
    toggleNoResults: vi.fn(),
    clearStories: vi.fn()
  });

  it(`limits category searches to ${MAX_FETCH_ATTEMPTS} batches per click`, async () => {
    vi.stubGlobal('document', { addEventListener: vi.fn() });

    const model = new NewsModel();
    model.setAllStoryIds(Array.from({ length: 60 }, (_, index) => index + 1));
    model.activeFilter = 'Gadgets';

    const api = {
      getStoryDetails: vi.fn(id => Promise.resolve({
        id,
        type: 'story',
        title: 'A story without the requested category',
        url: `https://example.com/${id}`
      }))
    };
    const view = createView();
    const i18nService = { translate: vi.fn(key => key) };

    const controller = new NewsController(api, model, view, i18nService);
    await controller.loadNextBatch();

    expect(api.getStoryDetails).toHaveBeenCalledTimes(MAX_FETCH_ATTEMPTS * model.itemsPerPage);
    expect(model.nextIdIndex).toBe(MAX_FETCH_ATTEMPTS * model.itemsPerPage);
    expect(view.hideLoader).toHaveBeenCalledOnce();
    expect(view.toggleLoadMoreButton).toHaveBeenLastCalledWith(true);
    expect(view.toggleNoResults).toHaveBeenLastCalledWith(true);
  });

  it('renders matches found before the limit and keeps loading available', async () => {
    vi.stubGlobal('document', { addEventListener: vi.fn() });

    const model = new NewsModel();
    model.setAllStoryIds(Array.from({ length: 60 }, (_, index) => index + 1));
    model.activeFilter = 'Gadgets';

    const api = {
      getStoryDetails: vi.fn(id => Promise.resolve({
        id,
        type: 'story',
        title: id === 1 ? 'New gaming gadget announced' : 'A story without the requested category',
        url: `https://example.com/${id}`
      }))
    };
    const view = createView();
    const controller = new NewsController(api, model, view, { translate: vi.fn(key => key) });

    await controller.loadNextBatch();

    expect(view.renderStories).toHaveBeenCalledWith([
      expect.objectContaining({ id: 1, category: 'Gadgets' })
    ]);
    expect(view.hideLoader).toHaveBeenCalledOnce();
    expect(view.toggleLoadMoreButton).toHaveBeenLastCalledWith(true);
  });
});
