import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { SkeletonModule } from 'primeng/skeleton';
import { TagModule } from 'primeng/tag';

import { NotificationsService } from './notifications.service';
import { Notification } from '../../domain/models/notification.models';
import { timeAgo } from '../../core/utils/date.util';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [RouterLink, SkeletonModule, TagModule],
  templateUrl: './notifications.component.html',
})
export class NotificationsComponent implements OnInit {
  service = inject(NotificationsService);
  private messageService = inject(MessageService);

  ngOnInit(): void {
    this.service.load(true);
  }

  notifAge(n: Notification): string {
    return timeAgo(n.created_at);
  }

  notifIcon(type: 'like' | 'comment'): string {
    return type === 'like' ? 'pi pi-heart' : 'pi pi-comment';
  }

  notifColor(type: 'like' | 'comment'): string {
    return type === 'like' ? 'text-red-400' : 'text-blue-400';
  }

  markRead(n: Notification) {
    if (n.is_read) return;
    this.service.markRead(n.id).subscribe({
      error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao marcar como lido' }),
    });
  }

  markAllRead() {
    this.service.markAllRead().subscribe({
      next: () => this.messageService.add({ severity: 'success', summary: 'Todas marcadas como lidas' }),
      error: () => this.messageService.add({ severity: 'error', summary: 'Erro ao atualizar' }),
    });
  }

  loadMore() {
    this.service.load();
  }
}
