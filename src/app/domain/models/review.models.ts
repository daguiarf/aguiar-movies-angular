import { ContentReference, ContentReferenceWrite } from './content.models';

export interface Review {
  id: number;
  user_username: string;
  content: ContentReference;
  text: string;
  rating: number | null;
  created_at: string;
  updated_at: string;
}

export interface ReviewCreate extends ContentReferenceWrite {
  text: string;
  rating?: number;
}

export interface ReviewUpdate {
  text?: string;
  rating?: number;
}
