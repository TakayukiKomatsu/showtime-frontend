export type ShowType = 'MOVIE' | 'ANIME' | 'SERIES';

export interface Show {
  id: string;
  studioId: string;
  title: string;
  description: string;
  type: ShowType;
  releaseYear: number;
  averageScore: number;
  totalReviews: number;
  mediaFiles: string[];
  createdAt: string;
  updatedAt: string;
}

export interface MediaUploadResponse {
  showId: string;
  message: string;
  uploadedFiles: string[];
  allMediaFiles: string[];
}

export interface CreateShowRequest {
  title: string;
  description: string;
  type: ShowType;
  releaseYear: number;
}

export interface UpdateShowRequest {
  title?: string;
  description?: string;
  type?: ShowType;
  releaseYear?: number;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  showId: string;
  showTitle: string;
  studioId: string;
  score: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReviewRequest {
  showId: string;
  score: number;
  comment: string;
}

export interface UpdateReviewRequest {
  score?: number;
  comment?: string;
}

export interface Favorite {
  id: string;
  userId: string;
  showId: string;
  showTitle: string;
  showType: ShowType;
  showAverageScore: number;
  studioId: string;
  createdAt: string;
}

export interface CreateFavoriteRequest {
  showId: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}
