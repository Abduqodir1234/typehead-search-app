import { createReducer, on } from '@ngrx/store';
import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { ImageAnnotation, Polygon } from '../../core/models';
import * as PolygonsActions from './polygons.actions';

export interface PolygonsState extends EntityState<Polygon> {
  annotationsByImage: { [imageId: string]: ImageAnnotation };
  selectedImageId: string | null;
  selectedPolygonId: string | null;
  isLoading: boolean;
  error: string | null;
}

export const polygonsAdapter: EntityAdapter<Polygon> = createEntityAdapter<Polygon>({
  selectId: (polygon: Polygon) => polygon.id,
});

export const initialState: PolygonsState = polygonsAdapter.getInitialState({
  annotationsByImage: {},
  selectedImageId: null,
  selectedPolygonId: null,
  isLoading: false,
  error: null,
});

export const polygonsReducer = createReducer(
  initialState,

  on(PolygonsActions.selectImage, (state, { imageId }) => ({
    ...state,
    selectedImageId: imageId,
  })),

  on(PolygonsActions.addPolygon, (state, { polygon }) => {
    let newState = polygonsAdapter.addOne(polygon, state);
    const imageId = polygon.imageId;

    if (!newState.annotationsByImage[imageId]) {
      newState.annotationsByImage[imageId] = {
        imageId,
        polygons: [],
      };
    }

    newState.annotationsByImage[imageId].polygons.push(polygon);

    return newState;
  }),

  on(PolygonsActions.updatePolygon, (state, { id, polygon }) => {
    const existingPolygon = state.entities[id];
    if (!existingPolygon) {
      return state;
    }

    const updatedPolygon = { ...existingPolygon, ...polygon };
    let newState = polygonsAdapter.updateOne(
      { id, changes: updatedPolygon },
      state
    );

    // Update denormalized index
    const imageId = existingPolygon.imageId;
    if (newState.annotationsByImage[imageId]) {
      const index = newState.annotationsByImage[imageId].polygons.findIndex(
        (p) => p.id === id
      );
      if (index >= 0) {
        newState.annotationsByImage[imageId].polygons[index] = updatedPolygon;
      }
    }

    return newState;
  }),

  on(PolygonsActions.deletePolygon, (state, { id }) => {
    const existingPolygon = state.entities[id];
    if (!existingPolygon) {
      return state;
    }

    let newState = polygonsAdapter.removeOne(id, state);

    // Update denormalized index
    const imageId = existingPolygon.imageId;
    if (newState.annotationsByImage[imageId]) {
      newState.annotationsByImage[imageId].polygons = newState.annotationsByImage[
        imageId
      ].polygons.filter((p) => p.id !== id);
    }

    return newState;
  }),

  on(PolygonsActions.clearPolygons, () => initialState),

  on(PolygonsActions.loadPolygons, (state, { polygons }) => {
    let newState = polygonsAdapter.setAll(polygons, state);

    // Rebuild denormalized index
    const annotationsByImage: { [imageId: string]: ImageAnnotation } = {};
    polygons.forEach((polygon) => {
      if (!annotationsByImage[polygon.imageId]) {
        annotationsByImage[polygon.imageId] = {
          imageId: polygon.imageId,
          polygons: [],
        };
      }
      annotationsByImage[polygon.imageId].polygons.push(polygon);
    });

    return {
      ...newState,
      annotationsByImage,
    };
  })
);
