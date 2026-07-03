import { ActionReducerMap } from '@ngrx/store';
import { AppState } from './app.state';
import { searchReducer } from './search/search.reducer';
import { pastQueriesReducer } from './past-queries/past-queries.reducer';
import { polygonsReducer } from './polygons/polygons.reducer';

export const appReducers: ActionReducerMap<AppState> = {
  search: searchReducer,
  pastQueries: pastQueriesReducer,
  polygons: polygonsReducer,
};

export * from './app.state';
export * from './search/search.selectors';
export * from './past-queries/past-queries.selectors';
export * from './polygons/polygons.selectors';
