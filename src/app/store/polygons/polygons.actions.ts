import { createAction, props } from '@ngrx/store';
import { Polygon } from '../../core/models';

export const selectImage = createAction(
  '[Polygons] Select Image',
  props<{ imageId: string }>()
);

export const addPolygon = createAction(
  '[Polygons] Add Polygon',
  props<{ polygon: Polygon }>()
);

export const updatePolygon = createAction(
  '[Polygons] Update Polygon',
  props<{ id: string; polygon: Partial<Polygon> }>()
);

export const deletePolygon = createAction(
  '[Polygons] Delete Polygon',
  props<{ id: string }>()
);

export const clearPolygons = createAction(
  '[Polygons] Clear Polygons'
);

export const loadPolygons = createAction(
  '[Polygons] Load Polygons',
  props<{ polygons: Polygon[] }>()
);
