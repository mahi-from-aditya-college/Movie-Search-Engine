export interface Movie {
  id: string; // Unified unique identifier (e.g., tmdb_12345, omdb_tt12345, or gemini_1)
  source: 'tmdb' | 'omdb' | 'gemini';
  originalId: string; // Raw ID from the provider
  title: string;
  year: string;
  poster: string | null;
  backdrop: string | null;
  overview: string;
  type: 'movie' | 'series' | 'episode' | 'game' | 'unknown';
  rating: string; // e.g., "7.8" or "7.8/10"
  releaseDate?: string;
  genres?: string[];
  director?: string;
  cast?: string[];
  runtime?: string;
  language?: string;
  votes?: string;
}

export interface SearchResponse {
  movies: Movie[];
  totalResults: number;
  page: number;
  totalPages: number;
  source: 'tmdb' | 'omdb' | 'gemini';
  apiStatus: {
    tmdbConfigured: boolean;
    omdbConfigured: boolean;
    activeSource: 'tmdb' | 'omdb' | 'gemini';
  };
}

export interface FilterOptions {
  query: string;
  type: 'all' | 'movie' | 'series' | 'episode';
  year: string;
  source: 'auto' | 'tmdb' | 'omdb' | 'gemini';
}
