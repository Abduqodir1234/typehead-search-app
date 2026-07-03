import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable()
export class UnsplashInterceptor implements HttpInterceptor {
  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    console.log(request.url);
    console.log(environment.unsplashApiKey);
    if (request.url.includes('api.unsplash.com')) {
      request = request.clone({
        setHeaders: {
          Authorization: `Client-ID ${environment.unsplashApiKey}`,
        },
      });
    }

    return next.handle(request);
  }
}
