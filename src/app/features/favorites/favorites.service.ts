import { Injectable, inject, signal } from '@angular/core';
import { catchError, finalize, of, tap } from 'rxjs';

import { ApiService } from '../../core/services/api.service';
import { apiEndpoints } from '../../core/config/api.config';
import { Favorite, FavoriteCreate } from '../../domain/models/favorite.models';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private api = inject(ApiService);

  favorites = signal<Favorite[]>([]);
  loading = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);

  load() {
    this.loading.set(true);
    this.error.set(null);

    this.api
      .get<any>(apiEndpoints.favorites.list)
      .pipe(
        tap((data) => this.favorites.set(Array.isArray(data) ? data : (data?.results ?? []))),
        catchError((err) => {
          console.error('Erro ao carregar favoritos', err);
          this.error.set('Não foi possível carregar os favoritos.');
          return of(null);
        }),
        finalize(() => this.loading.set(false))
      )
      .subscribe();
  }

  add(payload: FavoriteCreate) {
    this.saving.set(true);
    return this.api
      .post<Favorite>(apiEndpoints.favorites.list, { content_data: payload })
      .pipe(
        tap((data) => this.favorites.update((list) => [data, ...list])),
        finalize(() => this.saving.set(false))
      );
  }

  remove(id: number) {
    return this.api
      .delete<void>(apiEndpoints.favorites.detail(id))
      .pipe(tap(() => this.favorites.update((list) => list.filter((f) => f.id !== id))));
  }

  isFavorite(tmdbId: number): boolean {
    return this.favorites().some((f) => f.content.tmdb_id === tmdbId);
  }

  getFavoriteId(tmdbId: number): number | undefined {
    return this.favorites().find((f) => f.content.tmdb_id === tmdbId)?.id;
  }
}
