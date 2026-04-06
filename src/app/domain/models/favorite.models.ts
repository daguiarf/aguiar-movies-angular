import { ContentReference, ContentReferenceWrite } from './content.models';

export interface Favorite {
  id: number;
  content: ContentReference;
  created_at: string;
}

export type FavoriteCreate = ContentReferenceWrite;
