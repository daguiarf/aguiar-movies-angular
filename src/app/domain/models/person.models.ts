import { ContentItem } from './content.models';

export interface PersonDetail {
  id: number;
  tmdb_id?: number;
  name: string;
  biography?: string;
  birthday?: string | null;
  deathday?: string | null;
  place_of_birth?: string | null;
  profile_path?: string | null;
  known_for_department?: string;
  popularity?: number;
  gender?: number;
  movie_credits?: { cast: ContentItem[]; crew: ContentItem[] };
  tv_credits?: { cast: ContentItem[]; crew: ContentItem[] };
  combined_credits?: { cast: ContentItem[]; crew: ContentItem[] };
}
