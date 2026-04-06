import { ContentReference } from './content.models';
import { MediaType } from '../enums/media-type.enum';

export interface ForumPost {
  id: number;
  user_id?: number | string;
  user_username: string;
  content_reference: ContentReference;
  title: string;
  content: string;
  likes_count: number;
  comments_count: number;
  created_at: string;
  updated_at: string;
}

/** The API body merges content reference fields with post fields.
 *  The `title` here is the FORUM POST title.
 *  The content reference title is sent via `content_title`. */
export interface ForumPostCreate {
  tmdb_id: number;
  media_type: MediaType;
  /** Title of the referenced media (movie/show name) */
  content_title?: string;
  poster_path?: string;
  /** Title of the forum post itself */
  title: string;
  content: string;
}

export interface ForumPostUpdate {
  title?: string;
  content?: string;
}

export interface ForumComment {
  id: number;
  user_id?: number | string;
  user_username: string;
  content: string;
  created_at: string;
}

export interface ForumCommentCreate {
  content: string;
}

export interface ForumCommentUpdate {
  content: string;
}
