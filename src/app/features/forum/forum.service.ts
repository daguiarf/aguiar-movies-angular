import { Injectable, inject, signal } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { catchError, finalize, of, tap } from 'rxjs';

import { ApiService } from '../../core/services/api.service';
import { apiEndpoints } from '../../core/config/api.config';
import {
  ForumPost,
  ForumPostCreate,
  ForumPostUpdate,
  ForumComment,
  ForumCommentCreate,
  ForumCommentUpdate,
} from '../../domain/models/forum.models';
import { CursorPaginatedResponse } from '../../domain/models/content.models';

@Injectable({ providedIn: 'root' })
export class ForumService {
  private api = inject(ApiService);

  posts = signal<ForumPost[]>([]);
  hasMorePosts = signal(false);
  nextCursor = signal<number | null>(null);

  currentPost = signal<ForumPost | null>(null);
  comments = signal<ForumComment[]>([]);
  hasMoreComments = signal(false);
  nextCommentCursor = signal<number | null>(null);

  loading = signal(false);
  loadingPost = signal(false);
  loadingComments = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);

  loadPosts(reset = false) {
    if (reset) {
      this.posts.set([]);
      this.nextCursor.set(null);
    }

    this.loading.set(true);
    this.error.set(null);

    let params = new HttpParams().set('limit', 10);
    const cursor = this.nextCursor();
    if (cursor) params = params.set('last_id', cursor);

    this.api
      .get<CursorPaginatedResponse<ForumPost>>(apiEndpoints.forum.posts, { params })
      .pipe(
        tap((data) => {
          this.posts.update((existing) => [...existing, ...(data.results ?? [])]);
          this.hasMorePosts.set(data.has_more ?? false);
          this.nextCursor.set(data.next_cursor ?? null);
        }),
        catchError((err) => {
          console.error('Erro ao carregar posts', err);
          this.error.set('Não foi possível carregar os posts.');
          return of(null);
        }),
        finalize(() => this.loading.set(false))
      )
      .subscribe();
  }

  loadPost(id: number | string) {
    this.loadingPost.set(true);
    this.currentPost.set(null);

    this.api
      .get<ForumPost>(apiEndpoints.forum.postDetail(id))
      .pipe(
        tap((data) => this.currentPost.set(data)),
        catchError((err) => {
          console.error('Erro ao carregar post', err);
          this.error.set('Não foi possível carregar o post.');
          return of(null);
        }),
        finalize(() => this.loadingPost.set(false))
      )
      .subscribe();
  }

  loadComments(postId: number | string, reset = false) {
    if (reset) {
      this.comments.set([]);
      this.nextCommentCursor.set(null);
    }

    this.loadingComments.set(true);
    let params = new HttpParams().set('limit', 20);
    const cursor = this.nextCommentCursor();
    if (cursor) params = params.set('last_id', cursor);

    this.api
      .get<CursorPaginatedResponse<ForumComment>>(apiEndpoints.forum.comments(postId), { params })
      .pipe(
        tap((data) => {
          this.comments.update((existing) => [...existing, ...(data.results ?? [])]);
          this.hasMoreComments.set(data.has_more ?? false);
          this.nextCommentCursor.set(data.next_cursor ?? null);
        }),
        catchError((err) => {
          console.error('Erro ao carregar comentários', err);
          return of(null);
        }),
        finalize(() => this.loadingComments.set(false))
      )
      .subscribe();
  }

  createPost(payload: ForumPostCreate) {
    this.saving.set(true);
    const { title, content, tmdb_id, media_type, content_title, poster_path } = payload;
    return this.api
      .post<ForumPost>(apiEndpoints.forum.posts, {
        content_reference_data: { tmdb_id, media_type, title: content_title, poster_path },
        title,
        content,
      })
      .pipe(
        tap((data) => this.posts.update((list) => [data, ...list])),
        finalize(() => this.saving.set(false))
      );
  }

  updatePost(id: number, payload: ForumPostUpdate) {
    this.saving.set(true);
    return this.api
      .patch<ForumPost>(apiEndpoints.forum.postDetail(id), payload)
      .pipe(
        tap((updated) => {
          this.posts.update((list) => list.map((p) => (p.id === id ? updated : p)));
          if (this.currentPost()?.id === id) this.currentPost.set(updated);
        }),
        finalize(() => this.saving.set(false))
      );
  }

  deletePost(id: number) {
    return this.api
      .delete<void>(apiEndpoints.forum.postDetail(id))
      .pipe(tap(() => this.posts.update((list) => list.filter((p) => p.id !== id))));
  }

  likePost(id: number) {
    return this.api
      .post<{ likes_count: number }>(apiEndpoints.forum.postLike(id), {})
      .pipe(
        tap((data) => {
          const update = (p: ForumPost) =>
            p.id === id ? { ...p, likes_count: data.likes_count } : p;
          this.posts.update((list) => list.map(update));
          const current = this.currentPost();
          if (current?.id === id) this.currentPost.set(update(current));
        })
      );
  }

  createComment(postId: number | string, payload: ForumCommentCreate) {
    this.saving.set(true);
    return this.api
      .post<ForumComment>(apiEndpoints.forum.createComment(postId), payload)
      .pipe(
        tap((data) => {
          this.comments.update((list) => [...list, data]);
          const current = this.currentPost();
          if (current) {
            this.currentPost.set({ ...current, comments_count: current.comments_count + 1 });
          }
        }),
        finalize(() => this.saving.set(false))
      );
  }

  updateComment(id: number, payload: ForumCommentUpdate) {
    this.saving.set(true);
    return this.api
      .patch<ForumComment>(apiEndpoints.forum.commentDetail(id), payload)
      .pipe(
        tap((updated) =>
          this.comments.update((list) => list.map((c) => (c.id === id ? updated : c)))
        ),
        finalize(() => this.saving.set(false))
      );
  }

  deleteComment(id: number) {
    return this.api
      .delete<void>(apiEndpoints.forum.commentDetail(id))
      .pipe(
        tap(() => {
          this.comments.update((list) => list.filter((c) => c.id !== id));
          const current = this.currentPost();
          if (current) {
            this.currentPost.set({ ...current, comments_count: Math.max(0, current.comments_count - 1) });
          }
        })
      );
  }
}
