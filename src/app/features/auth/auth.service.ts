import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, finalize, tap, throwError } from 'rxjs';

import {
  AuthTokens,
  LoginPayload,
  RegisterPayload,
} from '../../domain/models/auth.models';
import { apiEndpoints } from '../../core/config/api.config';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  loading = signal(false);
  error = signal<string | null>(null);
  isAuthenticated = signal<boolean>(this.hasToken());

  private hasToken(): boolean {
    return !!localStorage.getItem('access_token');
  }

  login(payload: LoginPayload) {
    this.loading.set(true);
    this.error.set(null);

    return this.http.post<AuthTokens>(apiEndpoints.auth.login, payload).pipe(
      tap((tokens) => {
        localStorage.setItem('access_token', tokens.access);
        localStorage.setItem('refresh_token', tokens.refresh);
        this.isAuthenticated.set(true);
        this.router.navigate(['/movies']);
      }),
      catchError((error) => {
        const message =
          error?.error?.detail ||
          error?.error?.message ||
          'Não foi possível fazer login.';
        this.error.set(message);
        return throwError(() => error);
      }),
      finalize(() => this.loading.set(false))
    );
  }

  register(payload: RegisterPayload) {
    this.loading.set(true);
    this.error.set(null);

    return this.http.post(apiEndpoints.auth.register, payload).pipe(
      tap(() => {
        this.router.navigate(['/login']);
      }),
      catchError((error) => {
        const backendError = error?.error;

        if (typeof backendError === 'string') {
          this.error.set(backendError);
        } else if (backendError && typeof backendError === 'object') {
          const firstKey = Object.keys(backendError)[0];
          const firstValue = backendError[firstKey];
          this.error.set(
            Array.isArray(firstValue) ? firstValue[0] : 'Não foi possível registrar.'
          );
        } else {
          this.error.set('Não foi possível registrar.');
        }

        return throwError(() => error);
      }),
      finalize(() => this.loading.set(false))
    );
  }

  logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    this.isAuthenticated.set(false);
    this.router.navigate(['/login']);
  }

  syncAuthState() {
    this.isAuthenticated.set(this.hasToken());
  }
}