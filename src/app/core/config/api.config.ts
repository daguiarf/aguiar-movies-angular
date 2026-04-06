import { environment } from '../../../environments/environment';

export const API_URL = environment.apiUrl;

export const apiEndpoints = {
  auth: {
    login: `${API_URL}/api/auth/login/`,
    register: `${API_URL}/api/auth/register/`,
    refresh: `${API_URL}/api/auth/refresh/`,
  },

  movies: {
    popular: `${API_URL}/api/movies/popular/`,
    search: `${API_URL}/api/movies/search/`,
    detail: (id: number | string) => `${API_URL}/api/movies/${id}/`,
  },

  tv: {
    popular: `${API_URL}/api/tv/popular/`,
    detail: (id: number | string) => `${API_URL}/api/tv/${id}/`,
  },

  person: {
    detail: (id: number | string) => `${API_URL}/api/person/${id}/`,
  },

  genres: `${API_URL}/api/genres/`,

  favorites: {
    list: `${API_URL}/api/favorites/`,
    detail: (id: number | string) => `${API_URL}/api/favorites/${id}/`,
  },

  watchlist: {
    list: `${API_URL}/api/watchlist/`,
    detail: (id: number | string) => `${API_URL}/api/watchlist/${id}/`,
  },

  reviews: {
    list: `${API_URL}/api/reviews/`,
    detail: (id: number | string) => `${API_URL}/api/reviews/${id}/`,
  },

  forum: {
    posts: `${API_URL}/api/forum/posts/`,
    postDetail: (id: number | string) => `${API_URL}/api/forum/posts/${id}/`,
    postLike: (id: number | string) => `${API_URL}/api/forum/posts/${id}/like/`,
    comments: (postId: number | string) =>
      `${API_URL}/api/forum/posts/${postId}/comments/`,
    createComment: (postId: number | string) =>
      `${API_URL}/api/forum/posts/${postId}/comments/create/`,
    commentDetail: (id: number | string) => `${API_URL}/api/forum/comments/${id}/`,
  },

  notifications: {
    list: `${API_URL}/api/notifications/`,
    count: `${API_URL}/api/notifications/count/`,
    detail: (id: number | string) => `${API_URL}/api/notifications/${id}/`,
    read: (id: number | string) => `${API_URL}/api/notifications/${id}/read/`,
    readAll: `${API_URL}/api/notifications/read-all/`,
  },
};