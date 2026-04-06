import { Injectable, inject, signal } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { catchError, finalize, of, tap } from 'rxjs';

import { ApiService } from '../../core/services/api.service';
import { apiEndpoints } from '../../core/config/api.config';
import {
  ContentItem,
  Genre,
  MovieDetail,
  PaginatedResponse,
} from '../../domain/models/content.models';

@Injectable({ providedIn: 'root' })
export class MoviesService {
  private api = inject(ApiService);

  movies = signal<ContentItem[]>([]);
  movieDetail = signal<MovieDetail | null>(null);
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

    const params = new HttpParams().set('type', 'movie');

    this.api
      .get<{ genres?: Genre[]; results?: Genre[] }>(apiEndpoints.genres, { params })
      .pipe(
        tap((data) => {
          this.genres.set(data.genres ?? data.results ?? []);
        }),
        catchError((error) => {
          console.error('Erro ao carregar gêneros', error);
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
      .get<PaginatedResponse<ContentItem>>(apiEndpoints.movies.popular, { params })
      .pipe(
        tap((data) => {
          const incoming = data.results ?? [];
          if (append) {
            this.movies.update((existing) => [...existing, ...incoming]);
          } else {
            this.movies.set(incoming);
          }
          this.page.set(data.page ?? page);
          this.totalPages.set(data.total_pages ?? 1);
        }),
        catchError((error) => {
          console.error('Erro ao carregar filmes', error);
          this.error.set('Não foi possível carregar os filmes.');
          this.movies.set([]);
          return of(null);
        }),
        finalize(() => this.loading.set(false))
      )
      .subscribe();
  }

  loadDetail(id: number | string) {
    this.loadingDetail.set(true);
    this.detailError.set(null);
    this.movieDetail.set(null);

    this.api
      .get<MovieDetail>(apiEndpoints.movies.detail(id))
      .pipe(
        tap((data) => {
          this.movieDetail.set(data);
        }),
        catchError((error) => {
          console.error('Erro ao carregar detalhe do filme', error);
          this.detailError.set('Não foi possível carregar os detalhes do filme.');
          return of(null);
        }),
        finalize(() => this.loadingDetail.set(false))
      )
      .subscribe();
  }

  clearDetail() {
    this.movieDetail.set(null);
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
    if (current < this.totalPages()) {
      this.load(current + 1, true);
    }
  }

  prevPage() {
    const current = this.page();
    if (current > 1) this.load(current - 1);
  }

  get hasMore(): boolean {
    return this.page() < this.totalPages();
  }
}