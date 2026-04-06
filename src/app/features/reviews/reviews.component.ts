import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MessageService, ConfirmationService } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { RatingModule } from 'primeng/rating';
import { TextareaModule } from 'primeng/textarea';
import { SkeletonModule } from 'primeng/skeleton';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { AvatarModule } from 'primeng/avatar';

import { ReviewsService } from './reviews.service';
import { Review } from '../../domain/models/review.models';
import { tmdbPoster } from '../../core/utils/image.util';
import { timeAgo } from '../../core/utils/date.util';

@Component({
  selector: 'app-reviews',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    DialogModule,
    RatingModule,
    TextareaModule,
    SkeletonModule,
    ConfirmDialogModule,
    AvatarModule,
  ],
  templateUrl: './reviews.component.html',
})
export class ReviewsComponent implements OnInit {
  service = inject(ReviewsService);
  private messageService = inject(MessageService);
  private confirmService = inject(ConfirmationService);

  editDialogVisible = false;
  editingReview: Review | null = null;
  editText = '';
  editRating = 0;

  ngOnInit(): void {
    this.service.loadMine();
  }

  posterUrl(path: string | null): string {
    return tmdbPoster(path);
  }

  detailLink(review: Review): string {
    const id = review.content.tmdb_id;
    switch (review.content.media_type) {
      case 'tv': return `/tv/${id}`;
      case 'person': return `/person/${id}`;
      default: return `/movies/${id}`;
    }
  }

  reviewAge(review: Review): string {
    return timeAgo(review.created_at);
  }

  openEdit(review: Review) {
    this.editingReview = review;
    this.editText = review.text;
    this.editRating = review.rating ?? 0;
    this.editDialogVisible = true;
  }

  saveEdit() {
    const review = this.editingReview;
    if (!review) return;

    this.service.update(review.id, {
      text: this.editText,
      rating: this.editRating || undefined,
    }).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Avaliação atualizada!' });
        this.editDialogVisible = false;
      },
      error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao salvar' }),
    });
  }

  confirmDelete(review: Review) {
    this.confirmService.confirm({
      message: `Deletar sua avaliação de "${review.content.title}"?`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-star',
      acceptLabel: 'Deletar',
      rejectLabel: 'Cancelar',
      accept: () => this.deleteReview(review.id),
    });
  }

  private deleteReview(id: number) {
    this.service.remove(id).subscribe({
      next: () => this.messageService.add({ severity: 'info', summary: 'Avaliação removida' }),
      error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao remover' }),
    });
  }
}
