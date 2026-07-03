import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { tap, withLatestFrom } from 'rxjs/operators';
import * as PastQueriesActions from './past-queries.actions';
import { selectAllPastQueries } from './past-queries.selectors';

const STORAGE_KEY = 'typeahead_past_queries';

@Injectable({ providedIn: 'root' })
export class PastQueriesEffects {
  persistQueries$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          PastQueriesActions.addQuery,
          PastQueriesActions.removeQuery,
          PastQueriesActions.clearHistory
        ),
        withLatestFrom(this.store.select(selectAllPastQueries)),
        tap(([, queries]) => {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(queries));
        })
      ),
    { dispatch: false }
  );

  loadQueries$ = createEffect(() =>
    this.actions$.pipe(
      ofType('[App] Init'),
      tap(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          try {
            const queries = JSON.parse(saved).map((q: any) => ({
              ...q,
              timestamp: new Date(q.timestamp),
            }));
            this.store.dispatch(PastQueriesActions.loadQueries({ queries }));
          } catch (e) {
            console.error('Failed to parse saved queries:', e);
          }
        }
      })
    ),
    { dispatch: false }
  );

  constructor(
    private actions$: Actions,
    private store: Store
  ) {}
}
