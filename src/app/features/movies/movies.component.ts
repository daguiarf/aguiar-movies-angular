import { Component, OnInit, inject } from '@angular/core';

import { MoviesService } from './movies.service';
import { MediaCardComponent } from '../../shared/components/media-card/media-card.component';

@Component({
  selector: 'app-movies',
  standalone: true,
  imports: [MediaCardComponent],
  templateUrl: './movies.component.html',
})
export class MoviesComponent implements OnInit {
  service = inject(MoviesService);

  ngOnInit(): void {
    this.service.loadGenres();
    this.service.load();
  }

  trackById(_: number, item: { id: number }) {
    return item.id;
  }
}