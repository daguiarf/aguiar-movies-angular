import { Injectable, inject, signal } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { catchError, finalize, of, tap } from 'rxjs';

import { ApiService } from '../../core/services/api.service';
import { apiEndpoints } from '../../core/config/api.config';
import { ContentItem, PaginatedResponse } from '../../domain/models/content.models';

@Injectable({ providedIn: 'root' })
export class SearchService {
  private api = inject(ApiService);

  results = signal<ContentItem[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  query = signal('');
  page = signal(1);
  totalPages = signal(1);
  totalResults = signal(0);

  search(query: string, page = 1, append = false) {
    if (!query.trim()) {
      this.results.set([]);
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.query.set(query);

    const params = new HttpParams().set('query', query.trim()).set('page', page);

    this.api
      .get<PaginatedResponse<ContentItem>>(apiEndpoints.movies.search, { params })
      .pipe(
        tap((data) => {
          const incoming = data.results ?? [];
          if (append) {
            this.results.update((existing) => [...existing, ...incoming]);
          } else {
            this.results.set(incoming);
          }
          this.page.set(data.page ?? page);
          this.totalPages.set(data.total_pages ?? 1);
          this.totalResults.set(data.total_results ?? 0);
        }),
        catchError((err) => {
          console.error('Erro na busca', err);
          this.error.set('Não foi possível realizar a busca.');
          this.results.set([]);
          return of(null);
        }),
        finalize(() => this.loading.set(false))
      )
      .subscribe();
  }

  clear() {
    this.results.set([]);
    this.query.set('');
    this.page.set(1);
    this.totalPages.set(1);
    this.totalResults.set(0);
  }

  nextPage() {
    const current = this.page();
    if (current < this.totalPages()) this.search(this.query(), current + 1, true);
  }

  get hasMore(): boolean {
    return this.page() < this.totalPages();
  }

  prevPage() {
    const current = this.page();
    if (current > 1) this.search(this.query(), current - 1);
  }
}
