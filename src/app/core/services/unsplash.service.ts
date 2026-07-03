import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { SearchResult } from '../models';
import { UnsplashImage, UnsplashSearchResponse } from '../models/api-response';

@Injectable({
  providedIn: 'root',
})
export class UnsplashService {
  private readonly baseUrl = 'https://api.unsplash.com';
  private readonly apiKey = environment.unsplashApiKey;
  private readonly cache = new Map<string, Observable<{ results: SearchResult[]; total: number }>>();

  constructor(private http: HttpClient) {}

  search(
    query: string,
    page: number = 1,
    perPage: number = 20
  ): Observable<{ results: SearchResult[]; total: number }> {
    const cacheKey = `${query}_${page}_${perPage}`;

    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    const request = this.http
      .get<UnsplashSearchResponse>(
        `${this.baseUrl}/search/photos`,
        {
          params: {
            query,
            page: page.toString(),
            per_page: perPage.toString(),
          },
        }
      )
      .pipe(
        map((response) => ({
          results: response.results.map(this.mapToSearchResult),
          total: response.total,
        })),
        shareReplay(1)
      );

    this.cache.set(cacheKey, request);
    return request;
  }

  private mapToSearchResult(image: UnsplashImage): SearchResult {
    return {
      id: image.id,
      url: image.urls.regular,
      description: image.description || image.alt_description || '',
      photographer: image.user.name,
      photographerUrl: image.user.links.html,
      thumbnailUrl: image.urls.thumb,
      width: image.width,
      height: image.height,
      createdAt: new Date(image.created_at),
    };
  }
}
