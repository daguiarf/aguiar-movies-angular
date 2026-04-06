import { Injectable, inject, signal } from '@angular/core';
import { catchError, finalize, of, tap } from 'rxjs';

import { ApiService } from '../../core/services/api.service';
import { apiEndpoints } from '../../core/config/api.config';
import {
  WatchlistItem,
  WatchlistItemCreate,
  WatchlistItemUpdate,
} from '../../domain/models/watchlist.models';

@Injectable({ providedIn: 'root' })
export class WatchlistService {
  private api = inject(ApiService);

  items = signal<WatchlistItem[]>([]);
  loading = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);

  load() {
    this.loading.set(true);
    this.error.set(null);

    this.api
      .get<any>(apiEndpoints.watchlist.list)
      .pipe(
        tap((data) => this.items.set(Array.isArray(data) ? data : (data?.results ?? []))),
        catchError((err) => {
          console.error('Erro ao carregar watchlist', err);
          this.error.set('Não foi possível carregar a watchlist.');
          return of(null);
        }),
        finalize(() => this.loading.set(false))
      )
      .subscribe();
  }

  add(payload: WatchlistItemCreate) {
    this.saving.set(true);
    return this.api
      .post<WatchlistItem>(apiEndpoints.watchlist.list, { content_data: payload })
      .pipe(
        tap((data) => this.items.update((list) => [data, ...list])),
        finalize(() => this.saving.set(false))
      );
  }

  update(id: number, payload: WatchlistItemUpdate) {
    return this.api
      .patch<WatchlistItem>(apiEndpoints.watchlist.detail(id), payload)
      .pipe(
        tap((updated) =>
          this.items.update((list) => list.map((item) => (item.id === id ? updated : item)))
        )
      );
  }

  remove(id: number) {
    return this.api
      .delete<void>(apiEndpoints.watchlist.detail(id))
      .pipe(tap(() => this.items.update((list) => list.filter((i) => i.id !== id))));
  }

  isInWatchlist(tmdbId: number): boolean {
    return this.items().some((i) => i.content.tmdb_id === tmdbId);
  }

  getWatchlistId(tmdbId: number): number | undefined {
    return this.items().find((i) => i.content.tmdb_id === tmdbId)?.id;
  }
}
