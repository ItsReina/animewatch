"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { FaTrashAlt } from "react-icons/fa";

interface HistoryItem {
  id: number;
  title: string;
  coverImage: string;
  episode: number;
  totalEpisodes: number;
  timestamp: number;
}

export function ContinueWatching() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const loadHistory = () => {
      try {
        const stored = localStorage.getItem("animewatch_history");
        if (stored) {
          const list = JSON.parse(stored) as HistoryItem[];
          const sorted = list
            .sort((a, b) => b.timestamp - a.timestamp)
            .slice(0, 6);
          setHistory(sorted);
        }
      } catch (e) {
        console.error(e);
      }
    };

    loadHistory();
    window.addEventListener("storage", loadHistory);
    window.addEventListener("history-update", loadHistory);

    return () => {
      window.removeEventListener("storage", loadHistory);
      window.removeEventListener("history-update", loadHistory);
    };
  }, []);

  const closeConfirm = useCallback(() => setConfirmOpen(false), []);

  const clearHistory = useCallback(() => {
    try {
      localStorage.removeItem("animewatch_history");
    } catch {}
    setHistory([]);
    setConfirmOpen(false);
  }, []);

  useEffect(() => {
    if (!confirmOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setConfirmOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    cancelRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [confirmOpen]);

  if (history.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4">
      <div className="mb-4 flex items-end justify-between">
        <h2 className="text-xl font-bold sm:text-2xl">
          <span className="mr-2 inline-block h-5 w-1 rounded bg-accent align-middle" />
          Continue Watching
        </h2>
        <button
          onClick={() => setConfirmOpen(true)}
          className="text-xs text-muted hover:text-foreground hover:underline cursor-pointer"
        >
          Clear History
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {history.map((item) => (
          <Link
            key={item.id}
            href={`/watch/${item.id}?ep=${item.episode}`}
            className="group block"
          >
            <div className="relative aspect-video overflow-hidden rounded-lg bg-surface-2 ring-1 ring-border transition-all group-hover:ring-accent">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.coverImage}
                alt={item.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <span className="absolute bottom-2 left-2 rounded bg-accent px-1.5 py-0.5 text-xs font-semibold text-white">
                EP {item.episode}
              </span>
              <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100 bg-black/40">
                <svg
                  width="36"
                  height="36"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="text-white"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>
            <h3 className="mt-2 line-clamp-1 text-sm font-medium leading-snug text-foreground transition-colors group-hover:text-accent">
              {item.title}
            </h3>
          </Link>
        ))}
      </div>

      {confirmOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in"
            role="dialog"
            aria-modal="true"
            aria-labelledby="clear-history-title"
            aria-describedby="clear-history-desc"
          >
            <div
              onClick={closeConfirm}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />
            <div className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-2xl shadow-black/60 animate-modal-pop">
              <div className="pointer-events-none absolute -top-16 left-1/2 h-32 w-48 -translate-x-1/2 rounded-full bg-accent/20 blur-3xl" />
              <div className="relative flex flex-col items-center text-center">
                <div className="grid h-14 w-14 place-items-center rounded-full bg-accent/15 text-accent ring-1 ring-accent/30">
                  <FaTrashAlt className="text-xl" />
                </div>
                <h3
                  id="clear-history-title"
                  className="mt-4 text-lg font-bold text-foreground"
                >
                  Clear watch history?
                </h3>
                <p
                  id="clear-history-desc"
                  className="mt-1.5 text-sm leading-relaxed text-muted"
                >
                  All titles in Continue Watching will be removed from this device. This action can&apos;t be undone.
                </p>
                <div className="mt-6 grid w-full grid-cols-2 gap-3">
                  <button
                    ref={cancelRef}
                    onClick={closeConfirm}
                    className="cursor-pointer rounded-xl border border-border bg-surface-2 px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-border focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={clearHistory}
                    className="cursor-pointer rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-accent/30 transition-colors hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                  >
                    Clear History
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
