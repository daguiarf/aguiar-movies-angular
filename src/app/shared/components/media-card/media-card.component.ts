import { Component, Input, computed } from '@angular/core';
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

  imageUrl = computed(() => {
    const posterPath = this.item?.poster_path;
    return posterPath
      ? `https://image.tmdb.org/t/p/w500${posterPath}`
      : 'https://placehold.co/500x750?text=Sem+Imagem';
  });

  title = computed(() => {
    return this.item?.title || this.item?.name || 'Sem título';
  });

  subtitle = computed(() => {
    return this.item?.release_date || this.item?.first_air_date || '';
  });

  detailLink = computed(() => `/movies/${this.item?.id}`);
}