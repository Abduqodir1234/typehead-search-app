import { createAction, props } from '@ngrx/store';
import { PastQuery } from '../../core/models';

export const addQuery = createAction(
  '[Past Queries] Add Query',
  props<{ query: string; resultCount: number; timestamp: Date }>()
);

export const removeQuery = createAction(
  '[Past Queries] Remove Query',
  props<{ id: string }>()
);

export const clearHistory = createAction(
  '[Past Queries] Clear History'
);

export const loadQueries = createAction(
  '[Past Queries] Load Queries',
  props<{ queries: PastQuery[] }>()
);
