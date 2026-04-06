import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MessageService, ConfirmationService } from 'primeng/api';
import { SkeletonModule } from 'primeng/skeleton';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

import { WatchlistService } from './watchlist.service';
import { tmdbPoster } from '../../core/utils/image.util';
import { formatShortDate } from '../../core/utils/date.util';
import { WatchlistItem } from '../../domain/models/watchlist.models';

@Component({
  selector: 'app-watchlist',
  standalone: true,
  imports: [RouterLink, SkeletonModule, ToggleButtonModule, ConfirmDialogModule],
  templateUrl: './watchlist.component.html',
})
export class WatchlistComponent implements OnInit {
  service = inject(WatchlistService);
  private messageService = inject(MessageService);
  private confirmService = inject(ConfirmationService);

  ngOnInit(): void {
    this.service.load();
  }

  posterUrl(path: string | null) {
    return tmdbPoster(path);
  }

  detailLink(item: WatchlistItem): string {
    const id = item.content.tmdb_id;
    switch (item.content.media_type) {
      case 'tv': return `/tv/${id}`;
      case 'person': return `/person/${id}`;
      default: return `/movies/${id}`;
    }
  }

  watchDate(item: WatchlistItem): string {
    return item.watch_date ? formatShortDate(item.watch_date) : '';
  }

  toggleWatched(item: WatchlistItem) {
    const newWatched = !item.watched;
    this.service.update(item.id, {
      watched: newWatched,
      watch_date: newWatched ? new Date().toISOString().split('T')[0] : null,
    }).subscribe({
      next: () =>
        this.messageService.add({
          severity: 'success',
          summary: newWatched ? 'Marcado como assistido!' : 'Marcado como não assistido',
        }),
      error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao atualizar' }),
    });
  }

  confirmRemove(item: WatchlistItem) {
    this.confirmService.confirm({
      message: `Remover "${item.content.title}" da watchlist?`,
      header: 'Confirmar remoção',
      icon: 'pi pi-bookmark',
      acceptLabel: 'Remover',
      rejectLabel: 'Cancelar',
      accept: () => this.remove(item.id),
    });
  }

  get watchedCount(): number {
    return this.service.items().filter((i) => i.watched).length;
  }

  private remove(id: number) {
    this.service.remove(id).subscribe({
      next: () => this.messageService.add({ severity: 'info', summary: 'Removido da watchlist' }),
      error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao remover' }),
    });
  }
}
