import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register.component').then(
        (m) => m.RegisterComponent
      ),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./shared/layouts/main-layout/main-layout.component').then(
        (m) => m.MainLayoutComponent
      ),
    children: [
      {
        path: 'movies',
        loadComponent: () =>
          import('./features/movies/movies.component').then((m) => m.MoviesComponent),
      },
      {
        path: 'movies/:id',
        loadComponent: () =>
          import('./features/movies/movie-detail.component').then(
            (m) => m.MovieDetailComponent
          ),
      },
      {
        path: 'tv',
        loadComponent: () =>
          import('./features/tv/tv.component').then((m) => m.TvComponent),
      },
      {
        path: 'tv/:id',
        loadComponent: () =>
          import('./features/tv/tv-detail.component').then((m) => m.TvDetailComponent),
      },
      {
        path: 'person/:id',
        loadComponent: () =>
          import('./features/person/person.component').then((m) => m.PersonComponent),
      },
      {
        path: 'search',
        loadComponent: () =>
          import('./features/search/search.component').then((m) => m.SearchComponent),
      },
      {
        path: 'favorites',
        loadComponent: () =>
          import('./features/favorites/favorites.component').then(
            (m) => m.FavoritesComponent
          ),
      },
      {
        path: 'watchlist',
        loadComponent: () =>
          import('./features/watchlist/watchlist.component').then(
            (m) => m.WatchlistComponent
          ),
      },
      {
        path: 'reviews',
        loadComponent: () =>
          import('./features/reviews/reviews.component').then((m) => m.ReviewsComponent),
      },
      {
        path: 'forum',
        loadComponent: () =>
          import('./features/forum/forum.component').then((m) => m.ForumComponent),
      },
      {
        path: 'forum/:id',
        loadComponent: () =>
          import('./features/forum/forum-post.component').then(
            (m) => m.ForumPostComponent
          ),
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./features/notifications/notifications.component').then(
            (m) => m.NotificationsComponent
          ),
      },
      { path: '', redirectTo: 'movies', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: '' },
];