import { useState } from "react";
import { motion } from "framer-motion";
import {
  useSearchContent,
  useGetTrendingContent,
  getSearchContentQueryKey,
  getGetTrendingContentQueryKey,
} from "@workspace/api-client-react";
import { ContentCard } from "@/components/ui/content-card";
import { Search, Filter, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";

const GENRES = ["Action", "Comédie", "Drame", "Science-Fiction", "Horreur", "Thriller", "Animation", "Romance", "Documentaire"];

export default function Browse() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "movie" | "series">("all");

  const { data: searchResults, isLoading: searchLoading } = useSearchContent(
    { q: debouncedQuery, type: typeFilter },
    { query: { queryKey: getSearchContentQueryKey({ q: debouncedQuery, type: typeFilter }), enabled: debouncedQuery.length > 0 } }
  );

  const { data: trending, isLoading: trendingLoading } = useGetTrendingContent({
    query: { queryKey: getGetTrendingContentQueryKey(), enabled: debouncedQuery.length === 0 }
  });

  const handleSearch = (val: string) => {
    setQuery(val);
    const t = setTimeout(() => setDebouncedQuery(val), 300);
    return () => clearTimeout(t);
  };

  const items = debouncedQuery.length > 0 ? (searchResults || []) : (trending || []);
  const isLoading = debouncedQuery.length > 0 ? searchLoading : trendingLoading;

  return (
    <div className="min-h-screen bg-background px-4 sm:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-black text-white mb-6">Parcourir</h1>

        {/* Search bar */}
        <div className="relative max-w-xl mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            data-testid="input-search"
            type="search"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Rechercher films, séries..."
            className="pl-10 pr-10 bg-card border-border text-white placeholder:text-muted-foreground focus:border-primary/50 focus:ring-primary/20 rounded-xl h-11"
          />
          {query && (
            <button
              onClick={() => { setQuery(""); setDebouncedQuery(""); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
              data-testid="button-clear-search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Type filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-muted-foreground" />
          {(["all", "movie", "series"] as const).map((t) => (
            <button
              key={t}
              data-testid={`button-filter-${t}`}
              onClick={() => setTypeFilter(t)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                typeFilter === t
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/30"
                  : "bg-card border border-border text-muted-foreground hover:text-white hover:border-white/20"
              }`}
            >
              {t === "all" ? "Tout" : t === "movie" ? "Films" : "Séries"}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Results */}
      {debouncedQuery && (
        <p className="text-sm text-muted-foreground mb-4">
          {isLoading ? "Recherche..." : `${items.length} résultat${items.length !== 1 ? "s" : ""} pour "${debouncedQuery}"`}
        </p>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {isLoading
          ? Array.from({ length: 12 }).map((_, i) => (
              <div key={i}>
                <Skeleton className="aspect-[2/3] rounded-xl w-full" />
                <Skeleton className="h-3 mt-2 rounded w-3/4" />
                <Skeleton className="h-2 mt-1 rounded w-1/2" />
              </div>
            ))
          : items.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <ContentCard
                  id={item.id}
                  title={item.title}
                  posterUrl={item.posterUrl}
                  year={item.year}
                  type={item.type}
                  rating={item.rating}
                  className="w-full"
                />
              </motion.div>
            ))}
      </div>

      {!isLoading && items.length === 0 && debouncedQuery && (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <Search className="w-12 h-12 text-muted-foreground/40" />
          <p className="text-muted-foreground">Aucun résultat pour "{debouncedQuery}"</p>
        </div>
      )}
    </div>
  );
}
