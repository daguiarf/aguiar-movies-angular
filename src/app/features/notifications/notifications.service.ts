import { Injectable, inject, signal, OnDestroy } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { catchError, of, tap, finalize } from 'rxjs';

import { ApiService } from '../../core/services/api.service';
import { apiEndpoints } from '../../core/config/api.config';
import { Notification, NotificationCount } from '../../domain/models/notification.models';
import { CursorPaginatedResponse } from '../../domain/models/content.models';

@Injectable({ providedIn: 'root' })
export class NotificationsService implements OnDestroy {
  private api = inject(ApiService);
  private pollInterval: ReturnType<typeof setInterval> | null = null;

  notifications = signal<Notification[]>([]);
  unreadCount = signal(0);
  hasMore = signal(false);
  nextCursor = signal<number | null>(null);
  loading = signal(false);

  startPolling() {
    this.loadCount();
    this.pollInterval = setInterval(() => this.loadCount(), 60_000);
  }

  stopPolling() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
  }

  ngOnDestroy() {
    this.stopPolling();
  }

  loadCount() {
    this.api
      .get<NotificationCount>(apiEndpoints.notifications.count)
      .pipe(
        tap((data) => this.unreadCount.set(data.unread ?? 0)),
        catchError(() => of(null))
      )
      .subscribe();
  }

  load(reset = false) {
    if (reset) {
      this.notifications.set([]);
      this.nextCursor.set(null);
    }

    this.loading.set(true);
    let params = new HttpParams().set('limit', 20);
    const cursor = this.nextCursor();
    if (cursor) params = params.set('last_id', cursor);

    this.api
      .get<CursorPaginatedResponse<Notification>>(apiEndpoints.notifications.list, { params })
      .pipe(
        tap((data) => {
          this.notifications.update((existing) => [...existing, ...(data.results ?? [])]);
          this.hasMore.set(data.has_more ?? false);
          this.nextCursor.set(data.next_cursor ?? null);
        }),
        catchError((err) => {
          console.error('Erro ao carregar notificações', err);
          return of(null);
        }),
        finalize(() => this.loading.set(false))
      )
      .subscribe();
  }

  markRead(id: number) {
    return this.api
      .patch<Notification>(apiEndpoints.notifications.read(id), {})
      .pipe(
        tap((updated) => {
          this.notifications.update((list) => list.map((n) => (n.id === id ? updated : n)));
          if (!updated.is_read) return;
          this.unreadCount.update((c) => Math.max(0, c - 1));
        })
      );
  }

  markAllRead() {
    return this.api
      .patch<void>(apiEndpoints.notifications.readAll, {})
      .pipe(
        tap(() => {
          this.notifications.update((list) => list.map((n) => ({ ...n, is_read: true })));
          this.unreadCount.set(0);
        })
      );
  }
}
