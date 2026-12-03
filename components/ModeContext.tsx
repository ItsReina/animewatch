"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { IconType } from "react-icons";
import { FaBookOpen, FaFilm, FaToriiGate, FaTv } from "react-icons/fa";

export type AppMode = "anime" | "movies" | "series" | "manga";

export interface ModeInfo {
  id: AppMode;
  label: string;
  icon: IconType;
  tagline: string;
  description: string;
  path: string;
  color: string;
}

export const APP_MODES: Record<AppMode, ModeInfo> = {
  anime: {
    id: "anime",
    label: "Anime",
    icon: FaToriiGate,
    tagline: "Japanese & Chinese Animation",
    description: "Trending seasonal anime, donghua, movies & isekai sagas",
    path: "/",
    color: "#e50914",
  },
  movies: {
    id: "movies",
    label: "Movies",
    icon: FaFilm,
    tagline: "Blockbusters & Cinema",
    description: "Hollywood blockbusters, global cinema, sci-fi & action hits",
    path: "/movies",
    color: "#3b82f6",
  },
  series: {
    id: "series",
    label: "Series",
    icon: FaTv,
    tagline: "TV Shows & Dramas",
    description: "Binge-worthy TV series, crime sagas, sitcoms & acclaimed dramas",
    path: "/series",
    color: "#10b981",
  },
  manga: {
    id: "manga",
    label: "Manga",
    icon: FaBookOpen,
    tagline: "Manhwa & Webtoons",
    description: "Mihon-style manga catalog, webtoons, comics & instant reader",
    path: "/manga",
    color: "#f59e0b",
  },
};

interface ModeContextType {
  mode: AppMode;
  setMode: (mode: AppMode, navigate?: boolean) => void;
  modeInfo: ModeInfo;
  modesList: ModeInfo[];
}

const ModeContext = createContext<ModeContextType>({
  mode: "anime",
  setMode: () => {},
  modeInfo: APP_MODES.anime,
  modesList: Object.values(APP_MODES),
});

export function useAppMode() {
  return useContext(ModeContext);
}

const STORAGE_KEY = "animewatch_mode";

export function ModeProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mode, setModeState] = useState<AppMode>("anime");

  useEffect(() => {
    if (pathname.startsWith("/movies")) {
      setModeState("movies");
      try {
        localStorage.setItem(STORAGE_KEY, "movies");
      } catch {}
    } else if (pathname.startsWith("/series")) {
      setModeState("series");
      try {
        localStorage.setItem(STORAGE_KEY, "series");
      } catch {}
    } else if (pathname.startsWith("/manga")) {
      setModeState("manga");
      try {
        localStorage.setItem(STORAGE_KEY, "manga");
      } catch {}
    } else if (pathname === "/") {
      setModeState("anime");
      try {
        localStorage.setItem(STORAGE_KEY, "anime");
      } catch {}
    }
  }, [pathname]);

  const setMode = useCallback(
    (newMode: AppMode, navigate = true) => {
      setModeState(newMode);
      try {
        localStorage.setItem(STORAGE_KEY, newMode);
      } catch {}

      if (navigate && typeof window !== "undefined") {
        const targetPath = APP_MODES[newMode].path;
        if (pathname !== targetPath) {
          router.push(targetPath);
        }
      }
    },
    [pathname, router]
  );

  const modeInfo = useMemo(() => APP_MODES[mode] || APP_MODES.anime, [mode]);
  const modesList = useMemo(() => Object.values(APP_MODES), []);

  return (
    <ModeContext.Provider value={{ mode, setMode, modeInfo, modesList }}>
      {children}
    </ModeContext.Provider>
  );
}
