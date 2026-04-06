import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MessageService, ConfirmationService } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SkeletonModule } from 'primeng/skeleton';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

import { ForumService } from './forum.service';
import { SearchService } from '../search/search.service';
import { AuthService } from '../auth/auth.service';
import { timeAgo } from '../../core/utils/date.util';
import { tmdbPoster } from '../../core/utils/image.util';
import { ForumPost } from '../../domain/models/forum.models';
import { ContentItem } from '../../domain/models/content.models';
import { MediaType } from '../../domain/enums/media-type.enum';

@Component({
  selector: 'app-forum',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    DialogModule,
    InputTextModule,
    TextareaModule,
    SkeletonModule,
    ConfirmDialogModule,
    IconFieldModule,
    InputIconModule,
  ],
  templateUrl: './forum.component.html',
})
export class ForumComponent implements OnInit {
  service = inject(ForumService);
  searchService = inject(SearchService);
  private authService = inject(AuthService);
  private messageService = inject(MessageService);
  private confirmService = inject(ConfirmationService);

  currentUser = this.authService.currentUser;
  isOwner = (username: string) => !!username && username === this.currentUser()?.username;

  createDialogVisible = false;
  step: 'search' | 'write' = 'search';
  searchQuery = '';
  selectedContent: ContentItem | null = null;
  newPostTitle = '';
  newPostContent = '';

  ngOnInit(): void {
    this.service.loadPosts(true);
  }

  postAge(post: ForumPost): string {
    return timeAgo(post.created_at);
  }

  posterUrl(path: string | null | undefined): string {
    return tmdbPoster(path, 'w92');
  }

  openCreate() {
    this.step = 'search';
    this.searchQuery = '';
    this.selectedContent = null;
    this.newPostTitle = '';
    this.newPostContent = '';
    this.searchService.clear();
    this.createDialogVisible = true;
  }

  doSearch() {
    if (this.searchQuery.trim()) this.searchService.search(this.searchQuery.trim());
  }

  onSearchKey(event: KeyboardEvent) {
    if (event.key === 'Enter') this.doSearch();
  }

  selectContent(item: ContentItem) {
    this.selectedContent = item;
    this.step = 'write';
  }

  submitPost() {
    const content = this.selectedContent;
    if (!content || !this.newPostTitle.trim() || !this.newPostContent.trim()) return;

    const tmdbId = content.tmdb_id ?? content.id;
    const mediaType = (content.media_type ?? MediaType.Movie) as MediaType;
    const mediaTitle = content.title || content.name || '';

    this.service.createPost({
      tmdb_id: tmdbId,
      media_type: mediaType,
      content_title: mediaTitle,
      poster_path: content.poster_path ?? undefined,
      title: this.newPostTitle.trim(),
      content: this.newPostContent.trim(),
    }).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Post criado com sucesso!' });
        this.createDialogVisible = false;
      },
      error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao criar post' }),
    });
  }

  loadMore() {
    this.service.loadPosts();
  }

  confirmDelete(post: ForumPost) {
    this.confirmService.confirm({
      message: `Deletar o post "${post.title}"?`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-comments',
      acceptLabel: 'Deletar',
      rejectLabel: 'Cancelar',
      accept: () => this.service.deletePost(post.id).subscribe({
        next: () => this.messageService.add({ severity: 'info', summary: 'Post removido' }),
        error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao remover' }),
      }),
    });
  }
}
