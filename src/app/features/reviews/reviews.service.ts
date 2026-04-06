import { Injectable, inject, signal } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { catchError, finalize, of, tap } from 'rxjs';

import { ApiService } from '../../core/services/api.service';
import { apiEndpoints } from '../../core/config/api.config';
import { Review, ReviewCreate, ReviewUpdate } from '../../domain/models/review.models';

@Injectable({ providedIn: 'root' })
export class ReviewsService {
  private api = inject(ApiService);

  reviews = signal<Review[]>([]);
  loading = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);

  loadMine() {
    this.loading.set(true);
    this.error.set(null);

    const params = new HttpParams().set('mine', 'true');

    this.api
      .get<any>(apiEndpoints.reviews.list, { params })
      .pipe(
        tap((data) => this.reviews.set(Array.isArray(data) ? data : (data?.results ?? []))),
        catchError((err) => {
          console.error('Erro ao carregar reviews', err);
          this.error.set('Não foi possível carregar as avaliações.');
          return of(null);
        }),
        finalize(() => this.loading.set(false))
      )
      .subscribe();
  }

  loadForContent(tmdbId: number, mediaType: string) {
    this.loading.set(true);
    this.error.set(null);

    const params = new HttpParams().set('tmdb_id', tmdbId).set('media_type', mediaType);

    this.api
      .get<any>(apiEndpoints.reviews.list, { params })
      .pipe(
        tap((data) => this.reviews.set(Array.isArray(data) ? data : (data?.results ?? []))),
        catchError((err) => {
          console.error('Erro ao carregar reviews', err);
          this.error.set('Não foi possível carregar as avaliações.');
          return of(null);
        }),
        finalize(() => this.loading.set(false))
      )
      .subscribe();
  }

  create(payload: ReviewCreate) {
    this.saving.set(true);
    const { text, rating, ...contentData } = payload;
    return this.api
      .post<Review>(apiEndpoints.reviews.list, { content_data: contentData, text, rating })
      .pipe(
        tap((data) => this.reviews.update((list) => [data, ...list])),
        finalize(() => this.saving.set(false))
      );
  }

  update(id: number, payload: ReviewUpdate) {
    this.saving.set(true);
    return this.api
      .patch<Review>(apiEndpoints.reviews.detail(id), payload)
      .pipe(
        tap((updated) =>
          this.reviews.update((list) =>
            list.map((r) => (r.id === id ? updated : r))
          )
        ),
        finalize(() => this.saving.set(false))
      );
  }

  remove(id: number) {
    return this.api
      .delete<void>(apiEndpoints.reviews.detail(id))
      .pipe(tap(() => this.reviews.update((list) => list.filter((r) => r.id !== id))));
  }
}
