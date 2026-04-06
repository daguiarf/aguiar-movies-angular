import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { unwrapApiResponse } from '../utils/api-reponse.util';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  get<T>(url: string, options?: object): Observable<T> {
    return this.http.get<unknown>(url, options).pipe(
      map((response) => unwrapApiResponse<T>(response))
    );
  }

  post<T>(url: string, body: unknown, options?: object): Observable<T> {
    return this.http.post<unknown>(url, body, options).pipe(
      map((response) => unwrapApiResponse<T>(response))
    );
  }

  patch<T>(url: string, body: unknown, options?: object): Observable<T> {
    return this.http.patch<unknown>(url, body, options).pipe(
      map((response) => unwrapApiResponse<T>(response))
    );
  }

  delete<T>(url: string, options?: object): Observable<T> {
    return this.http.delete<unknown>(url, options).pipe(
      map((response) => unwrapApiResponse<T>(response))
    );
  }
}