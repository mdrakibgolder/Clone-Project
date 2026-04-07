"use client";

import Image from "next/image";
import { Bookmark, Heart, Play, Star } from "lucide-react";
import { getTmdbImageUrl } from "@/lib/tmdb";
import { MediaItem } from "@/types/tmdb";

type MediaCardProps = {
  item: MediaItem;
  liked: boolean;
  saved: boolean;
  canInteract: boolean;
  onToggleLike: (item: MediaItem) => Promise<void>;
  onToggleSave: (item: MediaItem) => Promise<void>;
};

function releaseYear(date: string | null) {
  if (!date) {
    return "TBA";
  }

  return date.slice(0, 4);
}

export function MediaCard({
  item,
  liked,
  saved,
  canInteract,
  onToggleLike,
  onToggleSave,
}: MediaCardProps) {
  const posterUrl = getTmdbImageUrl(item.posterPath, "w500");
  const watchUrl = `https://www.themoviedb.org/${item.mediaType}/${item.id}`;

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-white/10 bg-black/30 shadow-[0_20px_70px_-25px_rgba(0,0,0,0.8)] backdrop-blur-md">
      <div className="relative aspect-[2/3] overflow-hidden">
        {posterUrl ? (
          <Image
            src={posterUrl}
            alt={item.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-b from-neutral-700 to-neutral-900 px-4 text-center text-sm text-neutral-200">
            No poster available
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
      </div>

      <div className="absolute right-0 bottom-0 left-0 p-3 sm:p-4">
        <p className="mb-1 line-clamp-1 text-lg font-semibold text-white">{item.title}</p>
        <div className="mb-3 flex items-center gap-2 text-xs text-neutral-200">
          <span>{item.mediaType.toUpperCase()}</span>
          <span>•</span>
          <span>{releaseYear(item.releaseDate)}</span>
          <span>•</span>
          <span className="inline-flex items-center gap-1 text-amber-300">
            <Star size={12} className="fill-amber-300" />
            {item.voteAverage.toFixed(1)}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-red-500 px-2 py-2 text-xs font-semibold text-white transition hover:bg-red-400"
          >
            <Play size={14} />
            Watch
          </a>
          <button
            type="button"
            disabled={!canInteract}
            onClick={() => onToggleLike(item)}
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-white/10 px-2 py-2 text-xs font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Heart size={14} className={liked ? "fill-pink-400 text-pink-400" : ""} />
            Like
          </button>
          <button
            type="button"
            disabled={!canInteract}
            onClick={() => onToggleSave(item)}
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-white/10 px-2 py-2 text-xs font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Bookmark
              size={14}
              className={saved ? "fill-cyan-300 text-cyan-300" : ""}
            />
            Save
          </button>
        </div>
      </div>
    </article>
  );
}
