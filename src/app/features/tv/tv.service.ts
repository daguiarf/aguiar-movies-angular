import { Injectable, inject, signal } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { catchError, finalize, of, tap } from 'rxjs';

import { ApiService } from '../../core/services/api.service';
import { apiEndpoints } from '../../core/config/api.config';
import {
  ContentItem,
  Genre,
  TvDetail,
  PaginatedResponse,
} from '../../domain/models/content.models';
import { MediaType } from '../../domain/enums/media-type.enum';

@Injectable({ providedIn: 'root' })
export class TvService {
  private api = inject(ApiService);

  shows = signal<ContentItem[]>([]);
  showDetail = signal<TvDetail | null>(null);
  genres = signal<Genre[]>([]);
  loading = signal(false);
  loadingGenres = signal(false);
  loadingDetail = signal(false);
  error = signal<string | null>(null);
  detailError = signal<string | null>(null);
  page = signal(1);
  totalPages = signal(1);
  selectedGenreIds = signal<number[]>([]);

  loadGenres() {
    this.loadingGenres.set(true);
    const params = new HttpParams().set('type', 'tv');

    this.api
      .get<{ genres?: Genre[]; results?: Genre[] }>(apiEndpoints.genres, { params })
      .pipe(
        tap((data) => this.genres.set(data.genres ?? data.results ?? [])),
        catchError((err) => {
          console.error('Erro ao carregar gêneros', err);
          this.genres.set([]);
          return of(null);
        }),
        finalize(() => this.loadingGenres.set(false))
      )
      .subscribe();
  }

  load(page = 1, append = false) {
    this.loading.set(true);
    this.error.set(null);

    let params = new HttpParams().set('page', page);
    const genreIds = this.selectedGenreIds();
    if (genreIds.length) {
      params = params.set('genres', genreIds.join(','));
    }

    this.api
      .get<PaginatedResponse<ContentItem>>(apiEndpoints.tv.popular, { params })
      .pipe(
        tap((data) => {
          const incoming = (data.results ?? []).map(item => ({ ...item, media_type: MediaType.TV }));
          if (append) {
            this.shows.update((existing) => [...existing, ...incoming]);
          } else {
            this.shows.set(incoming);
          }
          this.page.set(data.page ?? page);
          this.totalPages.set(data.total_pages ?? 1);
        }),
        catchError((err) => {
          console.error('Erro ao carregar séries', err);
          this.error.set('Não foi possível carregar as séries.');
          this.shows.set([]);
          return of(null);
        }),
        finalize(() => this.loading.set(false))
      )
      .subscribe();
  }

  loadDetail(id: number | string) {
    this.loadingDetail.set(true);
    this.detailError.set(null);
    this.showDetail.set(null);

    this.api
      .get<TvDetail>(apiEndpoints.tv.detail(id))
      .pipe(
        tap((data) => this.showDetail.set(data)),
        catchError((err) => {
          console.error('Erro ao carregar detalhe da série', err);
          this.detailError.set('Não foi possível carregar os detalhes da série.');
          return of(null);
        }),
        finalize(() => this.loadingDetail.set(false))
      )
      .subscribe();
  }

  clearDetail() {
    this.showDetail.set(null);
    this.detailError.set(null);
  }

  toggleGenre(genreId: number) {
    this.selectedGenreIds.update((ids) =>
      ids.includes(genreId) ? ids.filter((id) => id !== genreId) : [...ids, genreId]
    );
    this.load(1);
  }

  clearGenres() {
    this.selectedGenreIds.set([]);
    this.load(1);
  }

  nextPage() {
    const current = this.page();
    if (current < this.totalPages()) this.load(current + 1, true);
  }

  prevPage() {
    const current = this.page();
    if (current > 1) this.load(current - 1);
  }

  get hasMore(): boolean {
    return this.page() < this.totalPages();
  }
}
