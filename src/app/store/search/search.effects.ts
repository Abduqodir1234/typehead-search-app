import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, debounceTime, switchMap, map, withLatestFrom } from 'rxjs/operators';
import { UnsplashService } from '../../core/services/unsplash.service';
import { selectSearchQuery, selectSearchPageSize } from './search.selectors';
import { AppState } from '../index';
import * as SearchActions from './search.actions';
import * as PastQueriesActions from '../past-queries/past-queries.actions';

@Injectable({ providedIn: 'root' })
export class SearchEffects {
  search$;

  searchPage$;

  constructor(
    private actions$: Actions,
    private unsplashService: UnsplashService,
    private store: Store,
  ) {
    this.search$ = createEffect(() =>
      actions$.pipe(
        ofType(SearchActions.search),
        debounceTime(400),
        switchMap(({ query }) =>
          this.unsplashService.search(query, 1, 20).pipe(
            map(({ results, total }) => {
              if (total > 0) {
                this.store.dispatch(
                  PastQueriesActions.addQuery({
                    query,
                    resultCount: total,
                    timestamp: new Date(),
                  }),
                );
              }
              return SearchActions.searchSuccess({
                results,
                totalCount: total,
              });
            }),
            catchError((error) =>
              of(
                SearchActions.searchFailure({
                  error: error.message || 'Failed to fetch search results',
                }),
              ),
            ),
          ),
        ),
      ),
    );

    this.searchPage$ = createEffect(() =>
      actions$.pipe(
        ofType(SearchActions.searchPage),
        withLatestFrom(
          this.store.select(selectSearchQuery),
          this.store.select(selectSearchPageSize)
        ),
        switchMap(([{ page }, query, pageSize]) =>
          this.unsplashService.search(query, page, pageSize).pipe(
            map(({ results, total }) =>
              SearchActions.searchPageSuccess({
                results,
                totalCount: total,
              }),
            ),
            catchError((error) =>
              of(
                SearchActions.searchPageFailure({
                  error: error.message || 'Failed to fetch more results',
                }),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
