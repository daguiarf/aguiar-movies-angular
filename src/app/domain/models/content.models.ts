import { MediaType } from "../enums/media-type.enum";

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

export interface MovieDetail extends ContentItem {
  runtime?: number;
  tagline?: string;
  homepage?: string;
  status?: string;
  genres?: Genre[];
  production_companies?: ProductionCompany[];
}