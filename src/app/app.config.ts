import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import {
  provideHttpClient,
  withInterceptors,
  HTTP_INTERCEPTORS,
  withInterceptorsFromDi,
} from '@angular/common/http';

import { routes } from './app.routes';
import { appReducers } from './store';
import { SearchEffects } from './store/search/search.effects';
import { PastQueriesEffects } from './store/past-queries/past-queries.effects';
import { PolygonsEffects } from './store/polygons/polygons.effects';
import { UnsplashInterceptor } from './core/http/unsplash.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()),
    { provide: HTTP_INTERCEPTORS, useClass: UnsplashInterceptor, multi: true },
    provideStore(appReducers),
    provideEffects(
      SearchEffects,
      // , PastQueriesEffects, PolygonsEffects
    ),
    provideStoreDevtools({ maxAge: 25, logOnly: false }),
  ],
};
