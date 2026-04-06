import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SkeletonModule } from 'primeng/skeleton';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

import { SearchService } from './search.service';
import { MediaCardComponent } from '../../shared/components/media-card/media-card.component';
import { InfiniteScrollDirective } from '../../shared/directives/infinite-scroll.directive';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [
    FormsModule,
    SkeletonModule,
    MediaCardComponent,
    InfiniteScrollDirective,
  ],
  templateUrl: './search.component.html',
})
export class SearchComponent implements OnInit, OnDestroy {
  service = inject(SearchService);

  queryInput = '';
  private input$ = new Subject<string>();
  private destroy$ = new Subject<void>();

  ngOnInit() {
    this.input$.pipe(
      debounceTime(350),
      distinctUntilChanged(),
      takeUntil(this.destroy$),
    ).subscribe(q => {
      if (q.trim()) {
        this.service.search(q.trim());
      } else {
        this.service.clear();
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onInput(value: string) {
    this.input$.next(value);
  }

  clearSearch() {
    this.queryInput = '';
    this.input$.next('');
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
