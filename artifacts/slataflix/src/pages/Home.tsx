import { useRef } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  useGetFeaturedContent,
  useGetTrendingContent,
  useGetNewEpisodes,
  useGetWatchProgress,
  getGetFeaturedContentQueryKey,
  getGetTrendingContentQueryKey,
  getGetNewEpisodesQueryKey,
  getGetWatchProgressQueryKey,
  useGetMe,
} from "@workspace/api-client-react";
import { ContentCard } from "@/components/ui/content-card";
import { Play, Info, ChevronLeft, ChevronRight, Star, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

function ContentRow({ title, items, isLoading }: { title: string; items: any[]; isLoading: boolean }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: "left" | "right") => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir === "right" ? 320 : -320, behavior: "smooth" });
    }
  };

  return (
    <div className="mb-10">
      <h2 className="text-lg font-bold text-white mb-4 px-4 sm:px-8">{title}</h2>
      <div className="relative group/row">
        <button
          onClick={() => scroll("left")}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-full bg-gradient-to-r from-background to-transparent flex items-center justify-start pl-2 opacity-0 group-hover/row:opacity-100 transition-opacity"
          data-testid="button-scroll-left"
        >
          <div className="w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center shadow-md hover:bg-muted transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </div>
        </button>

        <div
          ref={scrollRef}
          className="content-row flex gap-3 overflow-x-auto px-4 sm:px-8 pb-2"
        >
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex-shrink-0 w-36 sm:w-40 md:w-44">
                  <Skeleton className="aspect-[2/3] rounded-xl" />
                  <Skeleton className="h-3 mt-2 rounded w-3/4" />
                  <Skeleton className="h-2 mt-1 rounded w-1/2" />
                </div>
              ))
            : items.map((item) => (
                <ContentCard
                  key={item.id}
                  id={item.id}
                  title={item.title}
                  posterUrl={item.posterUrl}
                  year={item.year}
                  type={item.type}
                  rating={item.rating}
                />
              ))}
        </div>

        <button
          onClick={() => scroll("right")}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-full bg-gradient-to-l from-background to-transparent flex items-center justify-end pr-2 opacity-0 group-hover/row:opacity-100 transition-opacity"
          data-testid="button-scroll-right"
        >
          <div className="w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center shadow-md hover:bg-muted transition-colors">
            <ChevronRight className="w-4 h-4" />
          </div>
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const { data: featured, isLoading: featuredLoading } = useGetFeaturedContent({ query: { queryKey: getGetFeaturedContentQueryKey() } });
  const { data: trending, isLoading: trendingLoading } = useGetTrendingContent({ query: { queryKey: getGetTrendingContentQueryKey() } });
  const { data: newEpisodes, isLoading: newLoading } = useGetNewEpisodes({ query: { queryKey: getGetNewEpisodesQueryKey() } });
  const { data: progress } = useGetWatchProgress({ query: { queryKey: getGetWatchProgressQueryKey(), retry: false } });
  const { data: user } = useGetMe({ query: { retry: false } });

  const hero = featured?.[0];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      {hero || featuredLoading ? (
        <div className="relative h-[70vh] min-h-[500px] flex items-end overflow-hidden">
          {hero?.backdropUrl || hero?.posterUrl ? (
            <img
              src={hero.backdropUrl || hero.posterUrl || ""}
              alt={hero.title}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-secondary/30 via-background to-primary/10" />
          )}

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-transparent to-transparent" />

          {hero && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="relative z-10 px-4 sm:px-8 pb-16 max-w-2xl"
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-semibold uppercase tracking-widest text-primary">
                  {hero.type === "series" ? "Série" : "Film"}
                </span>
                {hero.rating && (
                  <div className="flex items-center gap-1">
                    <span className="text-muted-foreground">·</span>
                    <Star className="w-3 h-3 text-primary" fill="currentColor" />
                    <span className="text-xs text-muted-foreground">{hero.rating.toFixed(1)}</span>
                  </div>
                )}
                <span className="text-muted-foreground">·</span>
                <span className="text-xs text-muted-foreground">{hero.year}</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-black text-white mb-3 leading-tight">{hero.title}</h1>

              <p className="text-sm text-muted-foreground mb-6 line-clamp-2 max-w-lg leading-relaxed">
                {hero.description}
              </p>

              {hero.genres?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {hero.genres.slice(0, 3).map((g: string) => (
                    <span key={g} className="text-xs bg-card border border-border px-2.5 py-1 rounded-full text-muted-foreground">
                      {g}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-3">
                <Link href={`/watch/${hero.id}`}>
                  <button
                    data-testid="button-hero-play"
                    className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-3 rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-primary/30"
                  >
                    <Play className="w-4 h-4" fill="currentColor" />
                    Regarder
                  </button>
                </Link>
                <Link href={`/content/${hero.id}`}>
                  <button
                    data-testid="button-hero-info"
                    className="flex items-center gap-2 bg-card hover:bg-muted border border-border text-white font-semibold px-6 py-3 rounded-xl transition-all duration-200"
                  >
                    <Info className="w-4 h-4" />
                    Plus d'infos
                  </button>
                </Link>
              </div>
            </motion.div>
          )}
        </div>
      ) : (
        <div className="h-32" />
      )}

      {/* Continue watching */}
      {user && progress && progress.length > 0 && (
        <ContentRow
          title="Continuer a regarder"
          items={progress.filter(p => !p.completed).map(p => p.content)}
          isLoading={false}
        />
      )}

      {/* Featured */}
      <ContentRow
        title="A la une"
        items={featured || []}
        isLoading={featuredLoading}
      />

      {/* Trending */}
      <ContentRow
        title="Tendances"
        items={trending || []}
        isLoading={trendingLoading}
      />

      {/* New episodes */}
      <ContentRow
        title="Nouveaux episodes"
        items={newEpisodes || []}
        isLoading={newLoading}
      />

      <div className="h-16" />
    </div>
  );
}
