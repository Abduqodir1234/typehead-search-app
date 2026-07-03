import { SearchState } from './search/search.reducer';
import { PastQueriesState } from './past-queries/past-queries.reducer';
import { PolygonsState } from './polygons/polygons.reducer';

export interface AppState {
  search: SearchState;
  pastQueries: PastQueriesState;
  polygons: PolygonsState;
}
