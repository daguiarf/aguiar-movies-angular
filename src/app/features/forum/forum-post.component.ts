import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MessageService, ConfirmationService } from 'primeng/api';
import { SkeletonModule } from 'primeng/skeleton';
import { TextareaModule } from 'primeng/textarea';
import { InputTextModule } from 'primeng/inputtext';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

import { ForumService } from './forum.service';
import { AuthService } from '../auth/auth.service';
import { timeAgo } from '../../core/utils/date.util';
import { tmdbPoster } from '../../core/utils/image.util';
import { ForumComment } from '../../domain/models/forum.models';

@Component({
  selector: 'app-forum-post',
  standalone: true,
  imports: [RouterLink, FormsModule, SkeletonModule, TextareaModule, InputTextModule, ConfirmDialogModule],
  templateUrl: './forum-post.component.html',
})
export class ForumPostComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  service = inject(ForumService);
  private authService = inject(AuthService);
  private messageService = inject(MessageService);
  private confirmService = inject(ConfirmationService);

  currentUser = this.authService.currentUser;
  isOwner = (username: string) => !!username && username === this.currentUser()?.username;

  newComment = '';
  editingCommentId: number | null = null;
  editCommentText = '';

  // Post editing
  editingPost = false;
  editPostTitle = '';
  editPostContent = '';

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.service.loadPost(id);
      this.service.loadComments(id, true);
    }
  }

  postAge(dateStr: string): string {
    return timeAgo(dateStr);
  }

  posterUrl(path: string | null | undefined): string {
    return tmdbPoster(path);
  }

  likePost() {
    const post = this.service.currentPost();
    if (!post) return;
    this.service.likePost(post.id).subscribe({
      error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao curtir' }),
    });
  }

  loadMoreComments() {
    const post = this.service.currentPost();
    if (post) this.service.loadComments(post.id);
  }

  submitComment() {
    const post = this.service.currentPost();
    if (!post || !this.newComment.trim()) return;

    this.service.createComment(post.id, { content: this.newComment.trim() }).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Comentário adicionado!' });
        this.newComment = '';
      },
      error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao comentar' }),
    });
  }

  startEditComment(comment: ForumComment) {
    this.editingCommentId = comment.id;
    this.editCommentText = comment.content;
  }

  saveEditComment() {
    if (!this.editingCommentId || !this.editCommentText.trim()) return;

    this.service.updateComment(this.editingCommentId, { content: this.editCommentText.trim() }).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Comentário atualizado' });
        this.cancelEditComment();
      },
      error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao atualizar' }),
    });
  }

  cancelEditComment() {
    this.editingCommentId = null;
    this.editCommentText = '';
  }

  confirmDeleteComment(comment: ForumComment) {
    this.confirmService.confirm({
      message: 'Deletar este comentário?',
      header: 'Confirmar exclusão',
      icon: 'pi pi-comment',
      acceptLabel: 'Deletar',
      rejectLabel: 'Cancelar',
      accept: () => this.service.deleteComment(comment.id).subscribe({
        next: () => this.messageService.add({ severity: 'info', summary: 'Comentário removido' }),
        error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao remover' }),
      }),
    });
  }

  startEditPost() {
    const post = this.service.currentPost();
    if (!post) return;
    this.editPostTitle = post.title;
    this.editPostContent = post.content;
    this.editingPost = true;
  }

  saveEditPost() {
    const post = this.service.currentPost();
    if (!post || !this.editPostTitle.trim() || !this.editPostContent.trim()) return;
    this.service.updatePost(post.id, { title: this.editPostTitle.trim(), content: this.editPostContent.trim() }).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Post atualizado' });
        this.editingPost = false;
      },
      error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao atualizar' }),
    });
  }

  cancelEditPost() {
    this.editingPost = false;
  }

  confirmDeletePost() {
    const post = this.service.currentPost();
    if (!post) return;
    this.confirmService.confirm({
      message: `Deletar o post "${post.title}"?`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-comments',
      acceptLabel: 'Deletar',
      rejectLabel: 'Cancelar',
      accept: () => this.service.deletePost(post.id).subscribe({
        next: () => {
          this.messageService.add({ severity: 'info', summary: 'Post removido' });
          this.router.navigate(['/forum']);
        },
        error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao remover' }),
      }),
    });
  }
}
