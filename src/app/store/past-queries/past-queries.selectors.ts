import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PastQueriesState, pastQueriesAdapter } from './past-queries.reducer';

export const selectPastQueriesState = createFeatureSelector<PastQueriesState>('pastQueries');

export const {
  selectIds: selectPastQueriesIds,
  selectEntities: selectPastQueriesEntities,
  selectAll: selectAllPastQueries,
  selectTotal: selectPastQueriesTotal,
} = pastQueriesAdapter.getSelectors(selectPastQueriesState);

export const selectPastQueryById = (id: string) =>
  createSelector(selectPastQueriesEntities, (entities) => entities[id]);

export const selectPastQueryCount = createSelector(
  selectPastQueriesTotal,
  (count) => count
);

export const selectPastQueriesByQuery = (query: string) =>
  createSelector(selectAllPastQueries, (queries) =>
    queries.filter((q) =>
      q.query.toLowerCase().includes(query.toLowerCase())
    )
  );
