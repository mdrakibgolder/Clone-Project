import { MediaItem, MediaType } from "@/types/tmdb";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

type QueryValue = string | number | boolean | undefined;

type TmdbRawItem = {
  id?: number;
  media_type?: string;
  title?: string;
  name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  popularity?: number;
};

export function getTmdbImageUrl(
  path: string | null,
  size: "w342" | "w500" | "w780" = "w500",
): string {
  if (!path) {
    return "";
  }

  return `${TMDB_IMAGE_BASE_URL}/${size}${path}`;
}

export function normalizeTmdbMedia(item: TmdbRawItem): MediaItem | null {
  const rawType = item?.media_type;
  const mediaType: MediaType = rawType === "tv" ? "tv" : "movie";
  const title = item?.title ?? item?.name;

  if (!item?.id || !title) {
    return null;
  }

  return {
    id: item.id,
    mediaType,
    title,
    overview: item?.overview ?? "",
    posterPath: item?.poster_path ?? null,
    backdropPath: item?.backdrop_path ?? null,
    releaseDate: item?.release_date ?? item?.first_air_date ?? null,
    voteAverage: Number(item?.vote_average ?? 0),
    popularity: Number(item?.popularity ?? 0),
  };
}

export async function tmdbFetch(
  path: string,
  query: Record<string, QueryValue> = {},
) {
  const apiKey = process.env.TMDB_API_KEY;
  const readToken = process.env.TMDB_API_READ_ACCESS_TOKEN;

  if (!apiKey && !readToken) {
    throw new Error(
      "Missing TMDB credentials. Set TMDB_API_KEY or TMDB_API_READ_ACCESS_TOKEN.",
    );
  }

  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined) {
      params.set(key, String(value));
    }
  });

  if (apiKey) {
    params.set("api_key", apiKey);
  }

  const url = `${TMDB_BASE_URL}${path}?${params.toString()}`;

  const response = await fetch(url, {
    headers: readToken
      ? {
          Authorization: `Bearer ${readToken}`,
        }
      : undefined,
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`TMDB request failed (${response.status}): ${body}`);
  }

  return response.json();
}
