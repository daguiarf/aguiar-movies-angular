import { ContentReference, ContentReferenceWrite } from './content.models';

export interface WatchlistItem {
  id: number;
  content: ContentReference;
  watched: boolean;
  watch_date?: string | null;
  created_at: string;
}

export type WatchlistItemCreate = ContentReferenceWrite;

export interface WatchlistItemUpdate {
  watched?: boolean;
  watch_date?: string | null;
}
