import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SearchState } from './search.reducer';

export const selectSearchState = createFeatureSelector<SearchState>('search');

export const selectSearchResults = createSelector(
  selectSearchState,
  (state: SearchState) => state.results
);

export const selectSearchQuery = createSelector(
  selectSearchState,
  (state: SearchState) => state.query
);

export const selectSearchIsLoading = createSelector(
  selectSearchState,
  (state: SearchState) => state.isLoading
);

export const selectSearchError = createSelector(
  selectSearchState,
  (state: SearchState) => state.error
);

export const selectSearchTotalCount = createSelector(
  selectSearchState,
  (state: SearchState) => state.totalCount
);

export const selectSearchPage = createSelector(
  selectSearchState,
  (state: SearchState) => state.page
);

export const selectSearchPageSize = createSelector(
  selectSearchState,
  (state: SearchState) => state.pageSize
);
