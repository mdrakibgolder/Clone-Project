import { NextRequest, NextResponse } from "next/server";
import { normalizeTmdbMedia, tmdbFetch } from "@/lib/tmdb";
import { TmdbListResponse } from "@/types/tmdb";

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams.get("query")?.trim() ?? "";
    const page = Number(request.nextUrl.searchParams.get("page") ?? "1");

    if (!query) {
      return NextResponse.json({ items: [], page: 1, totalPages: 1 });
    }

    const data = (await tmdbFetch("/search/multi", {
      language: "en-US",
      query,
      page,
      include_adult: false,
    })) as TmdbListResponse;

    const rawItems = (data.results ?? []) as Parameters<typeof normalizeTmdbMedia>[0][];
    const items = rawItems
      .map(normalizeTmdbMedia)
      .filter((item): item is NonNullable<typeof item> => Boolean(item));

    return NextResponse.json({
      items,
      page: data.page ?? page,
      totalPages: data.total_pages ?? page,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
