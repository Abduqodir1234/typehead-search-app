import { createReducer, on } from '@ngrx/store';
import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { PastQuery } from '../../core/models';
import * as PastQueriesActions from './past-queries.actions';

export interface PastQueriesState extends EntityState<PastQuery> {
  isLoading: boolean;
  error: string | null;
  maxStoredQueries: number;
}

export const pastQueriesAdapter: EntityAdapter<PastQuery> = createEntityAdapter<PastQuery>({
  selectId: (query: PastQuery) => query.id,
  sortComparer: (a: PastQuery, b: PastQuery) => {
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  },
});

export const initialState: PastQueriesState = pastQueriesAdapter.getInitialState({
  isLoading: false,
  error: null,
  maxStoredQueries: 50,
});

export const pastQueriesReducer = createReducer(
  initialState,

  on(PastQueriesActions.addQuery, (state, { query, resultCount, timestamp }) => {
    const id = `${query}_${timestamp.getTime()}`;
    const newQuery: PastQuery = {
      id,
      query,
      resultCount,
      timestamp,
    };

    let newState = pastQueriesAdapter.addOne(newQuery, state);

    // Remove oldest queries if we exceed maxStoredQueries
    if (newState.ids.length > state.maxStoredQueries) {
      const idsToRemove = newState.ids.slice(state.maxStoredQueries) as string[];
      newState = pastQueriesAdapter.removeMany(idsToRemove, newState);
    }

    return newState;
  }),

  on(PastQueriesActions.removeQuery, (state, { id }) =>
    pastQueriesAdapter.removeOne(id, state)
  ),

  on(PastQueriesActions.clearHistory, () => initialState),

  on(PastQueriesActions.loadQueries, (state, { queries }) =>
    pastQueriesAdapter.setAll(queries, state)
  )
);
