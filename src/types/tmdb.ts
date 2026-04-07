export type MediaType = "movie" | "tv";

export type MediaItem = {
  id: number;
  mediaType: MediaType;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string | null;
  voteAverage: number;
  popularity: number;
};

export type TmdbListResponse = {
  page: number;
  total_pages: number;
  results: unknown[];
};
