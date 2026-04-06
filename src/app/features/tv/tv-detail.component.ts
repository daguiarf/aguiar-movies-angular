import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { SkeletonModule } from 'primeng/skeleton';
import { DialogModule } from 'primeng/dialog';
import { RatingModule } from 'primeng/rating';
import { TextareaModule } from 'primeng/textarea';
import { InputTextModule } from 'primeng/inputtext';

import { TvService } from './tv.service';
import { FavoritesService } from '../favorites/favorites.service';
import { WatchlistService } from '../watchlist/watchlist.service';
import { ReviewsService } from '../reviews/reviews.service';
import { ForumService } from '../forum/forum.service';
import { MediaType } from '../../domain/enums/media-type.enum';
import { Review } from '../../domain/models/review.models';
import { tmdbPoster, tmdbBackdrop, tmdbProfile } from '../../core/utils/image.util';
import { formatDate } from '../../core/utils/date.util';
import { SafeUrlPipe } from '../../shared/pipes/safe-url.pipe';

@Component({
  selector: 'app-tv-detail',
  standalone: true,
  imports: [RouterLink, FormsModule, SkeletonModule, DialogModule, RatingModule, TextareaModule, InputTextModule, SafeUrlPipe],
  templateUrl: './tv-detail.component.html',
})
export class TvDetailComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);

  service = inject(TvService);
  favoritesService = inject(FavoritesService);
  watchlistService = inject(WatchlistService);
  reviewsService = inject(ReviewsService);
  forumService = inject(ForumService);

  show = this.service.showDetail;
  loading = this.service.loadingDetail;
  error = this.service.detailError;

  backdropUrl = computed(() => tmdbBackdrop(this.show()?.backdrop_path));
  posterUrl = computed(() => tmdbPoster(this.show()?.poster_path));
  title = computed(() => this.show()?.title || this.show()?.name || 'Sem título');
  airDate = computed(() => formatDate(this.show()?.first_air_date || this.show()?.release_date));
  trailer = computed(() => {
    const videos = this.show()?.videos?.results ?? [];
    return videos.find((v) => v.type === 'Trailer' && v.site === 'YouTube' && v.official)
      || videos.find((v) => v.type === 'Trailer' && v.site === 'YouTube')
      || null;
  });
  topCast = computed(() => (this.show()?.credits?.cast ?? []).slice(0, 12));
  isFavorite = computed(() => {
    const id = this.show()?.tmdb_id ?? this.show()?.id;
    return id ? this.favoritesService.isFavorite(id) : false;
  });
  isInWatchlist = computed(() => {
    const id = this.show()?.tmdb_id ?? this.show()?.id;
    return id ? this.watchlistService.isInWatchlist(id) : false;
  });

  reviewDialogVisible = false;
  reviewText = '';
  reviewRating = 0;
  existingReview: Review | null = null;
  forumDialogVisible = false;
  forumTitle = '';
  forumContent = '';

  // Cast carousel
  castIndex = signal(0);
  readonly castVisible = 5;

  castPrev() { this.castIndex.update(v => Math.max(0, v - 1)); }
  castNext() { this.castIndex.update(v => Math.min(this.topCast().length - this.castVisible, v + 1)); }

  profileUrl(path: string | null | undefined) { return tmdbProfile(path); }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.service.loadDetail(id);
      this.favoritesService.load();
      this.watchlistService.load();
      this.reviewsService.loadForContent(Number(id), MediaType.TV);
    }
  }

  ngOnDestroy(): void { this.service.clearDetail(); }

  toggleFavorite() {
    const s = this.show();
    if (!s) return;
    const tmdbId = s.tmdb_id ?? s.id;
    if (this.isFavorite()) {
      const favId = this.favoritesService.getFavoriteId(tmdbId);
      if (!favId) return;
      this.favoritesService.remove(favId).subscribe({
        next: () => this.messageService.add({ severity: 'info', summary: 'Removido dos favoritos' }),
        error: () => this.messageService.add({ severity: 'error', summary: 'Erro' }),
      });
    } else {
      this.favoritesService.add({ tmdb_id: tmdbId, media_type: MediaType.TV, title: this.title(), poster_path: s.poster_path ?? undefined }).subscribe({
        next: () => this.messageService.add({ severity: 'success', summary: 'Adicionado aos favoritos!' }),
        error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao adicionar' }),
      });
    }
  }

  toggleWatchlist() {
    const s = this.show();
    if (!s) return;
    const tmdbId = s.tmdb_id ?? s.id;
    if (this.isInWatchlist()) {
      const wlId = this.watchlistService.getWatchlistId(tmdbId);
      if (!wlId) return;
      this.watchlistService.remove(wlId).subscribe({
        next: () => this.messageService.add({ severity: 'info', summary: 'Removido da watchlist' }),
        error: () => this.messageService.add({ severity: 'error', summary: 'Erro' }),
      });
    } else {
      this.watchlistService.add({ tmdb_id: tmdbId, media_type: MediaType.TV, title: this.title(), poster_path: s.poster_path ?? undefined }).subscribe({
        next: () => this.messageService.add({ severity: 'success', summary: 'Adicionado à watchlist!' }),
        error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao adicionar' }),
      });
    }
  }

  openReviewDialog() {
    const reviews = this.reviewsService.reviews();
    const tmdbId = this.show()?.tmdb_id ?? this.show()?.id;
    this.existingReview = reviews.find(r => r.content.tmdb_id === tmdbId) ?? null;
    this.reviewText = this.existingReview?.text ?? '';
    this.reviewRating = this.existingReview?.rating ?? 0;
    this.reviewDialogVisible = true;
  }

  submitReview() {
    const s = this.show();
    if (!s || !this.reviewText.trim()) return;
    const tmdbId = s.tmdb_id ?? s.id;

    if (this.existingReview) {
      this.reviewsService.update(this.existingReview.id, {
        text: this.reviewText.trim(),
        rating: this.reviewRating || undefined,
      }).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Avaliação atualizada!' });
          this.reviewDialogVisible = false;
        },
        error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao atualizar avaliação.' }),
      });
    } else {
      this.reviewsService.create({
        tmdb_id: tmdbId,
        media_type: MediaType.TV,
        title: this.title(),
        poster_path: s.poster_path ?? undefined,
        text: this.reviewText.trim(),
        rating: this.reviewRating || undefined,
      }).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Avaliação publicada!' });
          this.reviewDialogVisible = false;
        },
        error: (err) => {
          const msg = err?.status === 409 ? 'Você já avaliou esta série.' : 'Erro ao publicar avaliação.';
          this.messageService.add({ severity: 'error', summary: msg });
        },
      });
    }
  }

  openForumDialog() {
    this.forumTitle = '';
    this.forumContent = '';
    this.forumDialogVisible = true;
  }

  submitForumPost() {
    const s = this.show();
    if (!s || !this.forumTitle.trim() || !this.forumContent.trim()) return;
    const tmdbId = s.tmdb_id ?? s.id;

    this.forumService.createPost({
      tmdb_id: tmdbId,
      media_type: MediaType.TV,
      content_title: this.title(),
      poster_path: s.poster_path ?? undefined,
      title: this.forumTitle.trim(),
      content: this.forumContent.trim(),
    }).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Post criado no fórum!' });
        this.forumDialogVisible = false;
      },
      error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao criar post.' }),
    });
  }
}
