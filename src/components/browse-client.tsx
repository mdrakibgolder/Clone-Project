"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Clapperboard, LoaderCircle, LogOut, Save, Search, Sparkles } from "lucide-react";
import clsx from "clsx";
import { MediaCard } from "@/components/media-card";
import { useAppContext } from "@/providers/app-provider";
import { MediaItem } from "@/types/tmdb";

type FeedMode = "discover" | "liked" | "saved";

type ApiResponse = {
  items: MediaItem[];
  page: number;
  totalPages: number;
  error?: string;
};

function mergeMedia(existing: MediaItem[], incoming: MediaItem[]) {
  const map = new Map<string, MediaItem>();
  [...existing, ...incoming].forEach((item) => {
    map.set(`${item.mediaType}-${item.id}`, item);
  });
  return Array.from(map.values());
}

export function BrowseClient() {
  const {
    user,
    initializing,
    firebaseReady,
    signInWithGoogle,
    signOutUser,
    actionMap,
    toggleLike,
    toggleSave,
  } = useAppContext();

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [mode, setMode] = useState<FeedMode>("discover");
  const [items, setItems] = useState<MediaItem[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [query]);

  const actionItems = useMemo(() => Object.values(actionMap), [actionMap]);

  const likedItems = useMemo(
    () =>
      actionItems
        .filter((item) => item.liked)
        .map(
          (item) =>
            ({
              id: item.mediaId,
              mediaType: item.mediaType,
              title: item.title,
              overview: "",
              posterPath: item.posterPath,
              backdropPath: null,
              releaseDate: null,
              voteAverage: 0,
              popularity: 0,
            }) satisfies MediaItem,
        ),
    [actionItems],
  );

  const savedItems = useMemo(
    () =>
      actionItems
        .filter((item) => item.saved)
        .map(
          (item) =>
            ({
              id: item.mediaId,
              mediaType: item.mediaType,
              title: item.title,
              overview: "",
              posterPath: item.posterPath,
              backdropPath: null,
              releaseDate: null,
              voteAverage: 0,
              popularity: 0,
            }) satisfies MediaItem,
        ),
    [actionItems],
  );

  const fetchPage = useCallback(
    async (targetPage: number, replace = false) => {
      if (mode !== "discover") {
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const endpoint = debouncedQuery
          ? `/api/tmdb/search?query=${encodeURIComponent(debouncedQuery)}&page=${targetPage}`
          : `/api/tmdb/trending?page=${targetPage}`;

        const response = await fetch(endpoint);
        const data = (await response.json()) as ApiResponse;

        if (!response.ok) {
          throw new Error(data.error ?? "Failed to load content.");
        }

        setItems((previous) =>
          replace ? data.items : mergeMedia(previous, data.items),
        );
        setPage(data.page);
        setHasMore(data.page < data.totalPages);
      } catch (nextError) {
        setError(nextError instanceof Error ? nextError.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    },
    [debouncedQuery, mode],
  );

  useEffect(() => {
    if (mode !== "discover") {
      return;
    }

    setItems([]);
    setPage(0);
    setHasMore(true);
    void fetchPage(1, true);
  }, [debouncedQuery, fetchPage, mode]);

  const loadMore = useCallback(() => {
    if (loading || !hasMore || mode !== "discover") {
      return;
    }

    void fetchPage(page + 1);
  }, [fetchPage, hasMore, loading, mode, page]);

  useEffect(() => {
    const element = sentinelRef.current;
    if (!element) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first?.isIntersecting) {
          loadMore();
        }
      },
      {
        rootMargin: "260px",
      },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [loadMore]);

  const activeItems =
    mode === "liked" ? likedItems : mode === "saved" ? savedItems : items;

  return (
    <main className="min-h-screen px-4 py-8 sm:px-8 sm:py-12">
      <section className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-[#0f172a]/90 via-[#111827]/85 to-[#172554]/80 p-5 shadow-[0_35px_120px_-30px_rgba(0,0,0,0.75)] sm:p-8">
          <div className="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-pink-400/20 blur-3xl" />

          <div className="relative flex flex-col gap-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.25em] text-cyan-100">
                  <Sparkles size={13} />
                  Clone Project
                </p>
                <h1 className="font-display text-4xl text-white sm:text-6xl">
                  NETFLIX X INSTA
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-cyan-100/85 sm:text-base">
                  Browse trending movies and series, search TMDB instantly, then watch,
                  like, and save to your own cloud-backed lists.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {firebaseReady ? (
                  user ? (
                    <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-xs text-white sm:text-sm">
                      <span className="max-w-28 truncate sm:max-w-44">{user.displayName}</span>
                      <button
                        type="button"
                        onClick={() => void signOutUser()}
                        className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 transition hover:bg-white/20"
                      >
                        <LogOut size={14} />
                        Sign out
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void signInWithGoogle()}
                      disabled={initializing}
                      className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-cyan-100 disabled:opacity-40"
                    >
                      Continue with Google
                    </button>
                  )
                ) : (
                  <p className="rounded-xl border border-amber-300/30 bg-amber-200/15 px-3 py-2 text-xs text-amber-100">
                    Add Firebase env vars to enable likes/saves.
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <label className="group flex items-center gap-3 rounded-xl border border-white/10 bg-black/35 px-4 py-3 focus-within:border-cyan-300/50">
                <Search size={18} className="text-cyan-100/70" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search movies, shows, actors..."
                  className="w-full bg-transparent text-sm text-white placeholder:text-cyan-100/45 focus:outline-none sm:text-base"
                />
              </label>

              <div className="grid grid-cols-3 gap-2 text-xs sm:text-sm">
                {([
                  ["discover", "Discover"],
                  ["liked", "Liked"],
                  ["saved", "Saved"],
                ] as const).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setMode(key)}
                    className={clsx(
                      "rounded-xl px-3 py-2 font-semibold transition",
                      mode === key
                        ? "bg-white text-slate-900"
                        : "border border-white/15 bg-black/25 text-white hover:bg-black/40",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {mode !== "discover" && !user ? (
          <div className="mt-6 rounded-2xl border border-amber-300/20 bg-amber-200/10 p-4 text-sm text-amber-100">
            Sign in with Google to access your liked and saved lists.
          </div>
        ) : null}

        {error ? (
          <div className="mt-6 rounded-2xl border border-rose-300/20 bg-rose-200/10 p-4 text-sm text-rose-100">
            {error}
          </div>
        ) : null}

        <section className="mt-7 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
          {activeItems.map((item) => {
            const key = `${item.mediaType}-${item.id}`;
            const action = actionMap[key];

            return (
              <MediaCard
                key={key}
                item={item}
                liked={Boolean(action?.liked)}
                saved={Boolean(action?.saved)}
                canInteract={Boolean(user)}
                onToggleLike={toggleLike}
                onToggleSave={toggleSave}
              />
            );
          })}
        </section>

        {!activeItems.length && !loading ? (
          <div className="mt-10 rounded-2xl border border-white/10 bg-black/25 px-4 py-8 text-center text-sm text-cyan-100/80">
            {mode === "discover"
              ? "No content found. Try another search."
              : "Your list is empty. Like or save from Discover."}
          </div>
        ) : null}

        <div ref={sentinelRef} className="h-12" />

        {loading ? (
          <div className="mt-2 mb-8 flex items-center justify-center gap-2 text-sm text-white/80">
            <LoaderCircle size={18} className="animate-spin" />
            Loading more
          </div>
        ) : null}

        <div className="mb-4 flex items-center justify-center gap-2 text-xs text-cyan-100/60">
          <Clapperboard size={14} />
          TMDB discovery feed
          <Save size={12} />
          Firebase lists
        </div>
      </section>
    </main>
  );
}
