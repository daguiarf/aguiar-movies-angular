import { Component, OnInit, inject } from '@angular/core';
import { SkeletonModule } from 'primeng/skeleton';

import { MoviesService } from './movies.service';
import { MediaCardComponent } from '../../shared/components/media-card/media-card.component';
import { InfiniteScrollDirective } from '../../shared/directives/infinite-scroll.directive';

@Component({
  selector: 'app-movies',
  standalone: true,
  imports: [MediaCardComponent, SkeletonModule, InfiniteScrollDirective],
  templateUrl: './movies.component.html',
})
export class MoviesComponent implements OnInit {
  service = inject(MoviesService);

  ngOnInit(): void {
    this.service.loadGenres();
    this.service.load();
  }

  onScrolled() {
    if (!this.service.loading() && this.service.hasMore) {
      this.service.nextPage();
    }
  }

  trackById(_: number, item: { id: number }) {
    return item.id;
  }
}
