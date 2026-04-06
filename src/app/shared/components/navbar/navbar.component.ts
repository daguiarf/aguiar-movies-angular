import { Component, OnDestroy, OnInit, ViewChild, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Popover } from 'primeng/popover';

import { AuthService } from '../../../features/auth/auth.service';
import { NotificationsService } from '../../../features/notifications/notifications.service';
import { timeAgo } from '../../../core/utils/date.util';
import { Notification } from '../../../domain/models/notification.models';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, Popover],
  templateUrl: './navbar.component.html',
})
export class NavbarComponent implements OnInit, OnDestroy {
  @ViewChild('notifPanel') notifPanel!: Popover;

  private authService = inject(AuthService);
  notifService = inject(NotificationsService);
  mobileMenuOpen = signal(false);

  ngOnInit() {
    this.notifService.startPolling();
  }

  ngOnDestroy() {
    this.notifService.stopPolling();
  }

  toggleNotifPanel(event: Event) {
    this.notifPanel.toggle(event);
    if (!this.notifService.notifications().length) {
      this.notifService.load(true);
    }
  }

  markRead(n: Notification, event: Event) {
    event.stopPropagation();
    if (!n.is_read) this.notifService.markRead(n.id).subscribe();
  }

  markAllRead() {
    this.notifService.markAllRead().subscribe();
  }

  notifAge(dateStr: string): string {
    return timeAgo(dateStr);
  }

  logout() {
    this.authService.logout();
  }

  toggleMobileMenu() {
    this.mobileMenuOpen.update((v) => !v);
  }

  closeMobileMenu() {
    this.mobileMenuOpen.set(false);
  }
}
