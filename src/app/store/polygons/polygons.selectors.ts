import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PolygonsState, polygonsAdapter } from './polygons.reducer';

export const selectPolygonsState = createFeatureSelector<PolygonsState>('polygons');

export const {
  selectIds: selectPolygonsIds,
  selectEntities: selectPolygonsEntities,
  selectAll: selectAllPolygons,
  selectTotal: selectPolygonsTotal,
} = polygonsAdapter.getSelectors(selectPolygonsState);

export const selectPolygonById = (id: string) =>
  createSelector(selectPolygonsEntities, (entities) => entities[id]);

export const selectAnnotationsByImage = createSelector(
  selectPolygonsState,
  (state: PolygonsState) => state.annotationsByImage
);

export const selectPolygonsByImage = (imageId: string) =>
  createSelector(selectAnnotationsByImage, (annotationsByImage) => {
    return annotationsByImage[imageId]?.polygons || [];
  });

export const selectSelectedImageId = createSelector(
  selectPolygonsState,
  (state: PolygonsState) => state.selectedImageId
);

export const selectSelectedPolygonId = createSelector(
  selectPolygonsState,
  (state: PolygonsState) => state.selectedPolygonId
);
