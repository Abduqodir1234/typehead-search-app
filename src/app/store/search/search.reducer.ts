import { createReducer, on } from '@ngrx/store';
import { SearchResult } from '../../core/models';
import * as SearchActions from './search.actions';

export interface SearchState {
  results: SearchResult[];
  query: string;
  isLoading: boolean;
  error: string | null;
  totalCount: number;
  page: number;
  pageSize: number;
}

export const initialState: SearchState = {
  results: [],
  query: '',
  isLoading: false,
  error: null,
  totalCount: 0,
  page: 1,
  pageSize: 20,
};

export const searchReducer = createReducer(
  initialState,

  on(SearchActions.search, (state, { query }) => ({
    ...state,
    query,
    isLoading: true,
    error: null,
    page: 1,
    results: [],
  })),

  on(SearchActions.searchSuccess, (state, { results, totalCount }) => ({
    ...state,
    results,
    totalCount,
    isLoading: false,
    error: null,
  })),

  on(SearchActions.searchFailure, (state, { error }) => ({
    ...state,
    error,
    isLoading: false,
    results: [],
    totalCount: 0,
  })),

  on(SearchActions.searchPage, (state, { page }) => ({
    ...state,
    page,
    isLoading: true,
    error: null,
  })),

  on(SearchActions.searchPageSuccess, (state, { results, totalCount }) => ({
    ...state,
    results: [...state.results, ...results],
    totalCount,
    isLoading: false,
    error: null,
    page: state.page + 1,
  })),

  on(SearchActions.searchPageFailure, (state, { error }) => ({
    ...state,
    error,
    isLoading: false,
  })),

  on(SearchActions.clearSearch, () => initialState)
);
