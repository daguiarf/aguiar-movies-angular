import {
  HttpClient,
  HttpErrorResponse,
  HttpInterceptorFn,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';

import { apiEndpoints } from '../config/api.config';

interface RefreshResponse {
  access: string;
  refresh?: string;
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const http = inject(HttpClient);
  const router = inject(Router);

  const accessToken = localStorage.getItem('access_token');
  const refreshToken = localStorage.getItem('refresh_token');

  const isAuthRequest =
    req.url === apiEndpoints.auth.login ||
    req.url === apiEndpoints.auth.register ||
    req.url === apiEndpoints.auth.refresh;

  const request =
    accessToken && !isAuthRequest
      ? req.clone({
          setHeaders: {
            Authorization: `Bearer ${accessToken}`,
          },
        })
      : req;

  return next(request).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) {
        return throwError(() => error);
      }

      if (error.status !== 401 || isAuthRequest || !refreshToken) {
        return throwError(() => error);
      }

      return http
        .post<RefreshResponse>(apiEndpoints.auth.refresh, {
          refresh: refreshToken,
        })
        .pipe(
          switchMap((response) => {
            localStorage.setItem('access_token', response.access);

            if (response.refresh) {
              localStorage.setItem('refresh_token', response.refresh);
            }

            const retryReq = req.clone({
              setHeaders: {
                Authorization: `Bearer ${response.access}`,
              },
            });

            return next(retryReq);
          }),
          catchError((refreshError) => {
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            router.navigate(['/login']);
            return throwError(() => refreshError);
          })
        );
    })
  );
};