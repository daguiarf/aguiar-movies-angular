import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { SkeletonModule } from 'primeng/skeleton';
import { TooltipModule } from 'primeng/tooltip';
import { DialogModule } from 'primeng/dialog';
import { RatingModule } from 'primeng/rating';
import { TextareaModule } from 'primeng/textarea';

import { MoviesService } from './movies.service';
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
  selector: 'app-movie-detail',
  standalone: true,
  imports: [RouterLink, FormsModule, SkeletonModule, TooltipModule, DialogModule, RatingModule, TextareaModule, SafeUrlPipe],
  templateUrl: './movie-detail.component.html',
})
export class MovieDetailComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);

  service = inject(MoviesService);
  favoritesService = inject(FavoritesService);
  watchlistService = inject(WatchlistService);
  reviewsService = inject(ReviewsService);
  forumService = inject(ForumService);

  movie = this.service.movieDetail;
  loading = this.service.loadingDetail;
  error = this.service.detailError;

  backdropUrl = computed(() => tmdbBackdrop(this.movie()?.backdrop_path));
  posterUrl = computed(() => tmdbPoster(this.movie()?.poster_path));
  title = computed(() => this.movie()?.title || this.movie()?.name || 'Sem título');
  releaseDate = computed(() => formatDate(this.movie()?.release_date || this.movie()?.first_air_date));
  trailer = computed(() => {
    const videos = this.movie()?.videos?.results ?? [];
    return videos.find((v) => v.type === 'Trailer' && v.site === 'YouTube' && v.official)
      || videos.find((v) => v.type === 'Trailer' && v.site === 'YouTube')
      || null;
  });
  topCast = computed(() => (this.movie()?.credits?.cast ?? []).slice(0, 12));
  isFavorite = computed(() => {
    const id = this.movie()?.tmdb_id ?? this.movie()?.id;
    return id ? this.favoritesService.isFavorite(id) : false;
  });
  isInWatchlist = computed(() => {
    const id = this.movie()?.tmdb_id ?? this.movie()?.id;
    return id ? this.watchlistService.isInWatchlist(id) : false;
  });

  // Review dialog
  reviewDialogVisible = false;
  reviewText = '';
  reviewRating = 0;
  existingReview: Review | null = null;

  // Forum dialog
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
      this.reviewsService.loadForContent(Number(id), MediaType.Movie);
    } else {
      this.service.detailError.set('ID do filme não informado.');
    }
  }

  ngOnDestroy(): void { this.service.clearDetail(); }

  toggleFavorite() {
    const m = this.movie();
    if (!m) return;
    const tmdbId = m.tmdb_id ?? m.id;
    if (this.isFavorite()) {
      const favId = this.favoritesService.getFavoriteId(tmdbId);
      if (!favId) return;
      this.favoritesService.remove(favId).subscribe({
        next: () => this.messageService.add({ severity: 'info', summary: 'Removido dos favoritos' }),
        error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao remover' }),
      });
    } else {
      this.favoritesService.add({ tmdb_id: tmdbId, media_type: MediaType.Movie, title: this.title(), poster_path: m.poster_path ?? undefined }).subscribe({
        next: () => this.messageService.add({ severity: 'success', summary: 'Adicionado aos favoritos!' }),
        error: (err) => this.messageService.add({ severity: 'error', summary: err?.error?.message || 'Erro ao adicionar' }),
      });
    }
  }

  toggleWatchlist() {
    const m = this.movie();
    if (!m) return;
    const tmdbId = m.tmdb_id ?? m.id;
    if (this.isInWatchlist()) {
      const wlId = this.watchlistService.getWatchlistId(tmdbId);
      if (!wlId) return;
      this.watchlistService.remove(wlId).subscribe({
        next: () => this.messageService.add({ severity: 'info', summary: 'Removido da watchlist' }),
        error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao remover' }),
      });
    } else {
      this.watchlistService.add({ tmdb_id: tmdbId, media_type: MediaType.Movie, title: this.title(), poster_path: m.poster_path ?? undefined }).subscribe({
        next: () => this.messageService.add({ severity: 'success', summary: 'Adicionado à watchlist!' }),
        error: (err) => this.messageService.add({ severity: 'error', summary: err?.error?.message || 'Erro ao adicionar' }),
      });
    }
  }

  openReviewDialog() {
    const reviews = this.reviewsService.reviews();
    const tmdbId = this.movie()?.tmdb_id ?? this.movie()?.id;
    this.existingReview = reviews.find(r => r.content.tmdb_id === tmdbId) ?? null;
    this.reviewText = this.existingReview?.text ?? '';
    this.reviewRating = this.existingReview?.rating ?? 0;
    this.reviewDialogVisible = true;
  }

  submitReview() {
    const m = this.movie();
    if (!m || !this.reviewText.trim()) return;
    const tmdbId = m.tmdb_id ?? m.id;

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
        media_type: MediaType.Movie,
        title: this.title(),
        poster_path: m.poster_path ?? undefined,
        text: this.reviewText.trim(),
        rating: this.reviewRating || undefined,
      }).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Avaliação publicada!' });
          this.reviewDialogVisible = false;
        },
        error: (err) => {
          const msg = err?.status === 409 ? 'Você já avaliou este conteúdo.' : 'Erro ao publicar avaliação.';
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
    const m = this.movie();
    if (!m || !this.forumTitle.trim() || !this.forumContent.trim()) return;
    const tmdbId = m.tmdb_id ?? m.id;

    this.forumService.createPost({
      tmdb_id: tmdbId,
      media_type: MediaType.Movie,
      content_title: this.title(),
      poster_path: m.poster_path ?? undefined,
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
