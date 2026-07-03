import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { tap, withLatestFrom } from 'rxjs/operators';
import * as PolygonsActions from './polygons.actions';
import { selectAllPolygons } from './polygons.selectors';

const STORAGE_KEY = 'typeahead_polygons';

@Injectable({ providedIn: 'root' })
export class PolygonsEffects {
  persistPolygons$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          PolygonsActions.addPolygon,
          PolygonsActions.updatePolygon,
          PolygonsActions.deletePolygon,
          PolygonsActions.clearPolygons
        ),
        withLatestFrom(this.store.select(selectAllPolygons)),
        tap(([, polygons]) => {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(polygons));
        })
      ),
    { dispatch: false }
  );

  loadPolygons$ = createEffect(() =>
    this.actions$.pipe(
      ofType('[App] Init'),
      tap(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          try {
            const polygons = JSON.parse(saved).map((p: any) => ({
              ...p,
              createdAt: new Date(p.createdAt),
            }));
            this.store.dispatch(PolygonsActions.loadPolygons({ polygons }));
          } catch (e) {
            console.error('Failed to parse saved polygons:', e);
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
