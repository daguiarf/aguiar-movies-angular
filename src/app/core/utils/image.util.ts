export function tmdbPoster(path: string | null | undefined, size = 'w500'): string {
  return path
    ? `https://image.tmdb.org/t/p/${size}${path}`
    : 'https://placehold.co/500x750/18181b/71717a?text=Sem+Imagem';
}

export function tmdbBackdrop(path: string | null | undefined): string {
  return path ? `https://image.tmdb.org/t/p/original${path}` : '';
}

export function tmdbProfile(path: string | null | undefined): string {
  return path
    ? `https://image.tmdb.org/t/p/w185${path}`
    : 'https://placehold.co/185x278/18181b/71717a?text=Sem+Foto';
}

export function youtubeEmbed(key: string): string {
  return `https://www.youtube.com/embed/${key}`;
}
