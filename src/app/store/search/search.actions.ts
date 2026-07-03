import { createAction, props } from '@ngrx/store';
import { SearchResult } from '../../core/models';

export const search = createAction(
  '[Search] Search',
  props<{ query: string }>()
);

export const searchSuccess = createAction(
  '[Search] Search Success',
  props<{ results: SearchResult[]; totalCount: number }>()
);

export const searchFailure = createAction(
  '[Search] Search Failure',
  props<{ error: string }>()
);

export const searchPage = createAction(
  '[Search] Search Page',
  props<{ page: number }>()
);

export const searchPageSuccess = createAction(
  '[Search] Search Page Success',
  props<{ results: SearchResult[]; totalCount: number }>()
);

export const searchPageFailure = createAction(
  '[Search] Search Page Failure',
  props<{ error: string }>()
);

export const clearSearch = createAction(
  '[Search] Clear Search'
);
