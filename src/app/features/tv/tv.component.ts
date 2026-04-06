import { Component, OnInit, inject } from '@angular/core';
import { SkeletonModule } from 'primeng/skeleton';

import { TvService } from './tv.service';
import { MediaCardComponent } from '../../shared/components/media-card/media-card.component';
import { InfiniteScrollDirective } from '../../shared/directives/infinite-scroll.directive';

@Component({
  selector: 'app-tv',
  standalone: true,
  imports: [MediaCardComponent, SkeletonModule, InfiniteScrollDirective],
  templateUrl: './tv.component.html',
})
export class TvComponent implements OnInit {
  service = inject(TvService);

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
