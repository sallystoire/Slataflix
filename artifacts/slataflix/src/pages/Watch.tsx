import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  useGetContent,
  useFetchSeriesEpisodes,
  useGetVoiceStatus,
  useUpdateWatchProgress,
  useGetMe,
  getGetContentQueryKey,
  getFetchSeriesEpisodesQueryKey,
  getGetVoiceStatusQueryKey,
} from "@workspace/api-client-react";
import { ArrowLeft, Mic, MicOff, AlertTriangle, ChevronDown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Watch() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const [selectedEpisode, setSelectedEpisode] = useState<string | null>(null);
  const [showEpisodes, setShowEpisodes] = useState(false);

  const { data: content, isLoading } = useGetContent(id!, {
    query: { enabled: !!id, queryKey: getGetContentQueryKey(id!) }
  });

  const { data: episodes } = useFetchSeriesEpisodes(id!, {
    query: { enabled: !!id && content?.type === "series", queryKey: getFetchSeriesEpisodesQueryKey(id!) }
  });

  const { data: voiceStatus } = useGetVoiceStatus({
    query: {
      queryKey: getGetVoiceStatusQueryKey(),
      refetchInterval: 10000,
      retry: false,
    }
  });

  const { data: user } = useGetMe({ query: { retry: false } });
  const updateProgress = useUpdateWatchProgress();

  const inVoice = voiceStatus?.inVoice ?? false;

  const currentEpisode = episodes?.find(e => e.id === selectedEpisode) || episodes?.[0];

  const videoUrl = content?.type === "series"
    ? currentEpisode?.videoUrl
    : content?.videoUrl;

  const vidkingUrl = videoUrl
    ? `https://www.vidking.net/embed/${videoUrl}`
    : null;

  const handleProgressUpdate = () => {
    if (user && id) {
      updateProgress.mutate({
        contentId: id,
        data: {
          episodeId: currentEpisode?.id,
          progressSeconds: 0,
          durationSeconds: content?.duration || 0,
          completed: false,
        }
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Skeleton className="w-full max-w-4xl aspect-video rounded-lg" />
      </div>
    );
  }

  if (!content) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Contenu introuvable</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-black/80 backdrop-blur-sm">
        <button
          data-testid="button-back"
          onClick={() => setLocation(`/content/${id}`)}
          className="flex items-center gap-2 text-white/70 hover:text-white transition-colors text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour
        </button>

        <h1 className="text-sm font-semibold text-white truncate max-w-xs">
          {content.title}
          {currentEpisode && ` · S${currentEpisode.season}E${currentEpisode.episode}`}
        </h1>

        <div className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full ${inVoice ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}>
          {inVoice ? <Mic className="w-3 h-3" /> : <MicOff className="w-3 h-3" />}
          {inVoice ? "En vocal" : "Hors vocal"}
        </div>
      </div>

      {/* Video area */}
      <div className="relative flex-1 bg-black">
        <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
          {/* Video player or voice gate */}
          <AnimatePresence>
            {!inVoice && (
              <motion.div
                key="voice-gate"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-red-950 gap-6"
                data-testid="modal-voice-gate"
              >
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.15, type: "spring", stiffness: 200 }}
                  className="flex flex-col items-center gap-4 max-w-md px-6 text-center"
                >
                  <div className="w-16 h-16 rounded-full bg-red-500/20 border-2 border-red-500/40 flex items-center justify-center">
                    <AlertTriangle className="w-8 h-8 text-red-400" />
                  </div>
                  <h2 className="text-xl font-bold text-white" data-testid="text-voice-gate-message">
                    Vous devez etre en vocal pour continuer a regarder.
                  </h2>
                  <p className="text-sm text-red-300/80">
                    Rejoignez un salon vocal du serveur Discord pour reprendre la lecture.
                  </p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Player iframe */}
          {vidkingUrl && inVoice ? (
            <iframe
              key={vidkingUrl}
              src={vidkingUrl}
              className="absolute inset-0 w-full h-full"
              allowFullScreen
              allow="autoplay; fullscreen; picture-in-picture"
              onLoad={handleProgressUpdate}
              data-testid="iframe-player"
              title={content.title}
            />
          ) : !vidkingUrl && inVoice ? (
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
              <p>Aucune URL vidéo disponible pour ce contenu</p>
            </div>
          ) : null}

          {/* Placeholder when voice gate is shown but no video */}
          {!inVoice && (
            <div className="absolute inset-0 opacity-0 pointer-events-none">
              <div className="w-full h-full bg-black" />
            </div>
          )}
        </div>
      </div>

      {/* Episode selector for series */}
      {content.type === "series" && episodes && episodes.length > 0 && (
        <div className="bg-background border-t border-border">
          <button
            data-testid="button-toggle-episodes"
            onClick={() => setShowEpisodes(!showEpisodes)}
            className="w-full flex items-center justify-between px-6 py-4 hover:bg-muted/30 transition-colors"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <span>Episodes</span>
              {currentEpisode && (
                <span className="text-muted-foreground font-normal">
                  · S{currentEpisode.season}E{currentEpisode.episode}: {currentEpisode.title}
                </span>
              )}
            </div>
            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${showEpisodes ? "rotate-180" : ""}`} />
          </button>

          <AnimatePresence>
            {showEpisodes && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-6 pb-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-64 overflow-y-auto">
                  {episodes.map((ep) => (
                    <button
                      key={ep.id}
                      data-testid={`button-episode-${ep.id}`}
                      onClick={() => { setSelectedEpisode(ep.id); setShowEpisodes(false); }}
                      className={`flex items-center gap-3 p-3 rounded-lg text-left transition-all duration-200 ${
                        (currentEpisode?.id === ep.id || (!selectedEpisode && episodes[0]?.id === ep.id))
                          ? "bg-primary/20 border border-primary/40 text-primary"
                          : "bg-card border border-border text-white hover:border-white/20 hover:bg-muted"
                      }`}
                    >
                      <div className="flex-shrink-0 w-8 h-8 rounded-md bg-muted flex items-center justify-center text-xs font-bold">
                        {ep.episode}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">S{ep.season}E{ep.episode}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{ep.title}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
