import { MediaType } from '../enums/media-type.enum';

export interface Genre {
  id: number;
  name: string;
}

export interface ContentItem {
  id: number;
  tmdb_id?: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  media_type?: MediaType;
  genres?: Genre[];
}

export interface PaginatedResponse<T> {
  page?: number;
  results: T[];
  total_pages?: number;
  total_results?: number;
}

export interface CursorPaginatedResponse<T> {
  results: T[];
  next_cursor: number | null;
  has_more: boolean;
}

export interface GenreListResponse {
  genres?: Genre[];
  results?: Genre[];
}

export interface ProductionCompany {
  id: number;
  name: string;
  logo_path?: string | null;
  origin_country?: string;
}

export interface CastMember {
  id: number;
  name: string;
  character?: string;
  profile_path?: string | null;
  order?: number;
}

export interface CrewMember {
  id: number;
  name: string;
  job?: string;
  department?: string;
  profile_path?: string | null;
}

export interface Credits {
  cast: CastMember[];
  crew: CrewMember[];
}

export interface Video {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

export interface MovieDetail extends ContentItem {
  runtime?: number;
  tagline?: string;
  homepage?: string;
  status?: string;
  genres?: Genre[];
  production_companies?: ProductionCompany[];
  credits?: Credits;
  videos?: { results: Video[] };
}

export interface TvDetail extends ContentItem {
  number_of_episodes?: number;
  number_of_seasons?: number;
  episode_run_time?: number[];
  tagline?: string;
  homepage?: string;
  status?: string;
  genres?: Genre[];
  production_companies?: ProductionCompany[];
  credits?: Credits;
  videos?: { results: Video[] };
}

export interface ContentReference {
  id: number;
  tmdb_id: number;
  media_type: MediaType;
  title: string;
  poster_path: string | null;
}

export interface ContentReferenceWrite {
  tmdb_id: number;
  media_type: MediaType;
  title: string;
  poster_path?: string;
}
