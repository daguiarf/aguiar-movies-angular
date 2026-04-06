import { Component, OnDestroy, OnInit, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { MoviesService } from './movies.service';

@Component({
  selector: 'app-movie-detail',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './movie-detail.component.html',
})
export class MovieDetailComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  service = inject(MoviesService);

  movie = this.service.movieDetail;
  loading = this.service.loadingDetail;
  error = this.service.detailError;

  backdropUrl = computed(() => {
    const movie = this.movie();
    if (!movie?.backdrop_path) return null;
    return `https://image.tmdb.org/t/p/original${movie.backdrop_path}`;
  });

  posterUrl = computed(() => {
    const movie = this.movie();
    if (!movie?.poster_path) return 'https://placehold.co/500x750?text=Sem+Imagem';
    return `https://image.tmdb.org/t/p/w500${movie.poster_path}`;
  });

  title = computed(() => {
    const movie = this.movie();
    return movie?.title || movie?.name || 'Sem título';
  });

  releaseDate = computed(() => {
    const movie = this.movie();
    return movie?.release_date || movie?.first_air_date || '-';
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.service.loadDetail(id);
    } else {
      this.service.detailError.set('ID do filme não informado.');
    }
  }

  ngOnDestroy(): void {
    this.service.clearDetail();
  }
}