import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ContentItem } from '../../../domain/models/content.models';

@Component({
  selector: 'app-media-card',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './media-card.component.html',
})
export class MediaCardComponent {
  @Input({ required: true }) item!: ContentItem;

  get imageUrl(): string {
    return this.item?.poster_path
      ? `https://image.tmdb.org/t/p/w500${this.item.poster_path}`
      : 'https://placehold.co/500x750?text=Sem+Imagem';
  }

  get title(): string {
    return this.item?.title || this.item?.name || 'Sem título';
  }

  get subtitle(): string {
    return this.item?.release_date || this.item?.first_air_date || '';
  }

  get detailLink(): string {
    return `/movies/${this.item?.tmdb_id ?? this.item?.id}`;
  }
}