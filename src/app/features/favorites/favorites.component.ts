import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MessageService, ConfirmationService } from 'primeng/api';
import { SkeletonModule } from 'primeng/skeleton';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

import { FavoritesService } from './favorites.service';
import { tmdbPoster } from '../../core/utils/image.util';
import { Favorite } from '../../domain/models/favorite.models';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [RouterLink, SkeletonModule, ConfirmDialogModule],
  templateUrl: './favorites.component.html',
})
export class FavoritesComponent implements OnInit {
  service = inject(FavoritesService);
  private messageService = inject(MessageService);
  private confirmService = inject(ConfirmationService);

  ngOnInit(): void {
    this.service.load();
  }

  posterUrl(path: string | null) {
    return tmdbPoster(path);
  }

  detailLink(fav: Favorite): string {
    const id = fav.content.tmdb_id;
    switch (fav.content.media_type) {
      case 'tv': return `/tv/${id}`;
      case 'person': return `/person/${id}`;
      default: return `/movies/${id}`;
    }
  }

  confirmRemove(fav: Favorite) {
    this.confirmService.confirm({
      message: `Remover "${fav.content.title}" dos favoritos?`,
      header: 'Confirmar remoção',
      icon: 'pi pi-heart',
      acceptLabel: 'Remover',
      rejectLabel: 'Cancelar',
      accept: () => this.remove(fav.id),
    });
  }

  private remove(id: number) {
    this.service.remove(id).subscribe({
      next: () => this.messageService.add({ severity: 'info', summary: 'Removido dos favoritos' }),
      error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao remover' }),
    });
  }
}
