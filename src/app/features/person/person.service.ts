import { Injectable, inject, signal } from '@angular/core';
import { catchError, finalize, of, tap } from 'rxjs';

import { ApiService } from '../../core/services/api.service';
import { apiEndpoints } from '../../core/config/api.config';
import { PersonDetail } from '../../domain/models/person.models';

@Injectable({ providedIn: 'root' })
export class PersonService {
  private api = inject(ApiService);

  person = signal<PersonDetail | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  load(id: number | string) {
    this.loading.set(true);
    this.error.set(null);
    this.person.set(null);

    this.api
      .get<PersonDetail>(apiEndpoints.person.detail(id))
      .pipe(
        tap((data) => this.person.set(data)),
        catchError((err) => {
          console.error('Erro ao carregar pessoa', err);
          this.error.set('Não foi possível carregar os detalhes desta pessoa.');
          return of(null);
        }),
        finalize(() => this.loading.set(false))
      )
      .subscribe();
  }

  clear() {
    this.person.set(null);
    this.error.set(null);
  }
}
