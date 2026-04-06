import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TagModule } from 'primeng/tag';

import { ContentItem } from '../../../domain/models/content.models';
import { MediaType } from '../../../domain/enums/media-type.enum';
import { tmdbPoster } from '../../../core/utils/image.util';

@Component({
  selector: 'app-media-card',
  standalone: true,
  imports: [RouterLink, TagModule],
  templateUrl: './media-card.component.html',
})
export class MediaCardComponent {
  @Input({ required: true }) item!: ContentItem;

  get imageUrl(): string {
    return tmdbPoster(this.item?.poster_path);
  }

  get title(): string {
    return this.item?.title || this.item?.name || 'Sem título';
  }

  get subtitle(): string {
    const date = this.item?.release_date || this.item?.first_air_date;
    if (!date) return '';
    return date.substring(0, 4);
  }

  get detailLink(): string {
    const id = this.item?.tmdb_id ?? this.item?.id;
    switch (this.item?.media_type) {
      case MediaType.TV:
        return `/tv/${id}`;
      case MediaType.Person:
        return `/person/${id}`;
      default:
        return `/movies/${id}`;
    }
  }

  get mediaLabel(): string {
    switch (this.item?.media_type) {
      case MediaType.TV:
        return 'Série';
      case MediaType.Person:
        return 'Pessoa';
      default:
        return '';
    }
  }

  get ratingColor(): string {
    const r = this.item?.vote_average ?? 0;
    if (r >= 7) return 'success';
    if (r >= 5) return 'warn';
    return 'danger';
  }
}
