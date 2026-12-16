"use client";

import { useState, useEffect, useCallback, useRef, useTransition } from "react";
import {
  globalSearchAction,
  type SearchResult,
  type SearchResultType,
} from "@/lib/api/search/action";

export type { SearchResult, SearchResultType };

export function useGlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isPending, startTransition] = useTransition();
  const requestId = useRef(0);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const search = useCallback(
    (term: string) => {
      setQuery(term);
      if (!term.trim()) {
        setResults([]);
        return;
      }
      const id = ++requestId.current;
      startTransition(async () => {
        try {
          const result = await globalSearchAction({ query: term.trim() });
          // A slower earlier response must not overwrite the latest query.
          if (id !== requestId.current) return;
          setResults(result?.data?.results ?? []);
        } catch {
          if (id === requestId.current) setResults([]);
        }
      });
    },
    [],
  );

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setResults([]);
  }, []);

  return { open, setOpen, query, search, results, isPending, close };
}
