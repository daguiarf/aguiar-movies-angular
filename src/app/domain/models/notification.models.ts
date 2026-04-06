export interface Notification {
  id: number;
  notification_type: 'like' | 'comment';
  message: string;
  sender_username: string;
  post_id: number;
  post_title: string;
  is_read: boolean;
  created_at: string;
}

export interface NotificationCount {
  total: number;
  unread: number;
}
