import { Link, useParams } from "wouter";
import { motion } from "framer-motion";
import {
  useGetContent,
  useFetchSeriesEpisodes,
  useGetWatchlist,
  useAddToWatchlist,
  useRemoveFromWatchlist,
  useGetMe,
  getGetContentQueryKey,
  getFetchSeriesEpisodesQueryKey,
  getGetWatchlistQueryKey,
} from "@workspace/api-client-react";
import { Play, Plus, Check, Star, Clock, ArrowLeft, Calendar, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

export default function ContentDetail() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();

  const { data: content, isLoading } = useGetContent(id!, {
    query: { enabled: !!id, queryKey: getGetContentQueryKey(id!) }
  });

  const { data: episodes } = useFetchSeriesEpisodes(id!, {
    query: { enabled: !!id && content?.type === "series", queryKey: getFetchSeriesEpisodesQueryKey(id!) }
  });

  const { data: user } = useGetMe({ query: { retry: false } });
  const { data: watchlist } = useGetWatchlist({
    query: { queryKey: getGetWatchlistQueryKey(), enabled: !!user, retry: false }
  });

  const addToWatchlist = useAddToWatchlist();
  const removeFromWatchlist = useRemoveFromWatchlist();

  const isInWatchlist = watchlist?.some((w: any) => w.id === id);

  const handleWatchlistToggle = () => {
    if (!user) {
      toast({ title: "Connectez-vous pour gérer votre liste", variant: "destructive" });
      return;
    }
    if (isInWatchlist) {
      removeFromWatchlist.mutate({ contentId: id! }, {
        onSuccess: () => toast({ title: "Retiré de votre liste" }),
      });
    } else {
      addToWatchlist.mutate({ contentId: id! }, {
        onSuccess: () => toast({ title: "Ajouté à votre liste" }),
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background px-4 sm:px-8 py-8">
        <Skeleton className="h-[50vh] rounded-xl mb-6" />
        <Skeleton className="h-8 w-64 mb-3" />
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    );
  }

  if (!content) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Contenu introuvable</p>
          <Link href="/">
            <button className="text-primary text-sm hover:underline">Retour à l'accueil</button>
          </Link>
        </div>
      </div>
    );
  }

  const backdropSrc = content.backdropUrl || content.posterUrl;

  return (
    <div className="min-h-screen bg-background">
      {/* Backdrop */}
      <div className="relative h-[55vh] min-h-[400px] overflow-hidden">
        {backdropSrc ? (
          <img src={backdropSrc} alt={content.title} className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-secondary/20 to-primary/10" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/70 via-transparent to-transparent" />

        <Link href="/" className="absolute top-6 left-6 flex items-center gap-2 text-white/70 hover:text-white transition-colors text-sm z-10">
          <ArrowLeft className="w-4 h-4" />
          Retour
        </Link>
      </div>

      {/* Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 sm:px-8 -mt-32 relative z-10 max-w-5xl"
      >
        <div className="flex gap-6 items-end mb-6">
          {content.posterUrl && (
            <div className="hidden sm:block flex-shrink-0 w-40 aspect-[2/3] rounded-xl overflow-hidden shadow-2xl border border-border">
              <img src={content.posterUrl} alt={content.title} className="w-full h-full object-cover" />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className={`text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full ${content.type === "series" ? "bg-secondary/20 text-secondary border border-secondary/30" : "bg-primary/20 text-primary border border-primary/30"}`}>
                {content.type === "series" ? "Série" : "Film"}
              </span>
              {content.rating && (
                <div className="flex items-center gap-1 bg-card border border-border px-2.5 py-1 rounded-full">
                  <Star className="w-3 h-3 text-primary" fill="currentColor" />
                  <span className="text-xs font-semibold text-white">{content.rating.toFixed(1)}</span>
                </div>
              )}
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {content.year}
              </span>
              {content.duration && (
                <span className="text-sm text-muted-foreground flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {Math.floor(content.duration / 60)}h {content.duration % 60}min
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-white mb-3">{content.title}</h1>

            {content.genres && content.genres.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {content.genres.map((g: string) => (
                  <span key={g} className="text-xs bg-card border border-border px-2.5 py-1 rounded-full text-muted-foreground">{g}</span>
                ))}
              </div>
            )}

            <div className="flex items-center gap-3 flex-wrap">
              <Link href={`/watch/${content.id}`}>
                <button
                  data-testid="button-watch"
                  className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-3 rounded-xl transition-all hover:scale-[1.02] shadow-lg shadow-primary/30"
                >
                  <Play className="w-4 h-4" fill="currentColor" />
                  Regarder
                </button>
              </Link>
              <button
                data-testid="button-watchlist-toggle"
                onClick={handleWatchlistToggle}
                className="flex items-center gap-2 bg-card hover:bg-muted border border-border text-white font-semibold px-5 py-3 rounded-xl transition-all"
              >
                {isInWatchlist ? <Check className="w-4 h-4 text-primary" /> : <Plus className="w-4 h-4" />}
                {isInWatchlist ? "Dans ma liste" : "Ma liste"}
              </button>
            </div>
          </div>
        </div>

        {/* Description */}
        <p className="text-muted-foreground leading-relaxed mb-8 max-w-2xl">{content.description}</p>

        {/* Cast */}
        {content.cast && content.cast.length > 0 && (
          <div className="mb-8">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
              <Users className="w-4 h-4" />
              Casting
            </h3>
            <p className="text-sm text-white">{content.cast.join(", ")}</p>
          </div>
        )}

        {/* Episodes */}
        {content.type === "series" && episodes && episodes.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-bold text-white mb-4">Episodes ({episodes.length})</h3>
            <div className="space-y-2">
              {episodes.map((ep) => (
                <Link key={ep.id} href={`/watch/${content.id}`}>
                  <motion.div
                    whileHover={{ x: 4 }}
                    className="flex items-center gap-4 p-4 bg-card border border-border rounded-xl hover:border-primary/30 hover:bg-muted/50 transition-all group cursor-pointer"
                    data-testid={`card-episode-${ep.id}`}
                  >
                    {ep.thumbnailUrl ? (
                      <img src={ep.thumbnailUrl} alt={ep.title} className="w-24 aspect-video object-cover rounded-lg flex-shrink-0" />
                    ) : (
                      <div className="w-24 aspect-video bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-lg font-bold text-muted-foreground">{ep.episode}</span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-secondary font-semibold">S{ep.season}E{ep.episode}</span>
                        <span className="text-xs text-muted-foreground">·</span>
                        {ep.duration && <span className="text-xs text-muted-foreground">{ep.duration} min</span>}
                      </div>
                      <p className="font-semibold text-white text-sm truncate">{ep.title}</p>
                      {ep.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{ep.description}</p>}
                    </div>
                    <Play className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
                  </motion.div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
