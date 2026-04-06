import { Component, OnDestroy, OnInit, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SkeletonModule } from 'primeng/skeleton';

import { PersonService } from './person.service';
import { MediaCardComponent } from '../../shared/components/media-card/media-card.component';
import { tmdbProfile } from '../../core/utils/image.util';
import { formatDate } from '../../core/utils/date.util';
import { MediaType } from '../../domain/enums/media-type.enum';

@Component({
  selector: 'app-person',
  standalone: true,
  imports: [RouterLink, SkeletonModule, MediaCardComponent],
  templateUrl: './person.component.html',
})
export class PersonComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  service = inject(PersonService);

  person = this.service.person;
  loading = this.service.loading;
  error = this.service.error;

  profileUrl = computed(() => tmdbProfile(this.person()?.profile_path));
  birthday = computed(() => formatDate(this.person()?.birthday));
  deathday = computed(() => (this.person()?.deathday ? formatDate(this.person()?.deathday) : null));

  knownForMovies = computed(() => {
    const p = this.person();
    if (!p) return [];
    const cast = p.combined_credits?.cast ?? p.movie_credits?.cast ?? [];
    return cast
      .filter((c) => c.poster_path)
      .sort((a, b) => (b.vote_average ?? 0) - (a.vote_average ?? 0))
      .slice(0, 10)
      .map((c) => ({ ...c, media_type: c.media_type ?? MediaType.Movie }));
  });

  genderLabel = computed(() => {
    switch (this.person()?.gender) {
      case 1: return 'Feminino';
      case 2: return 'Masculino';
      default: return null;
    }
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.service.load(id);
  }

  ngOnDestroy(): void {
    this.service.clear();
  }
}
