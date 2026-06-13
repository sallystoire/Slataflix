import { useLocation } from "wouter";
import { motion } from "framer-motion";
import {
  useGetMe,
  useGetWatchProgress,
  useGetWatchlist,
  useGetUserPreferences,
  useUpdateUserPreferences,
  useLogout,
  getGetMeQueryKey,
  getGetWatchProgressQueryKey,
  getGetWatchlistQueryKey,
  getGetUserPreferencesQueryKey,
} from "@workspace/api-client-react";
import { ContentCard } from "@/components/ui/content-card";
import { removeToken } from "@/lib/auth";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { LogOut, Clock, Bookmark, Settings, Shield } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Profile() {
  const [, setLocation] = useLocation();

  const { data: user, isLoading: userLoading } = useGetMe({
    query: { queryKey: getGetMeQueryKey(), retry: false }
  });

  const { data: progress } = useGetWatchProgress({
    query: { queryKey: getGetWatchProgressQueryKey(), enabled: !!user, retry: false }
  });

  const { data: watchlist } = useGetWatchlist({
    query: { queryKey: getGetWatchlistQueryKey(), enabled: !!user, retry: false }
  });

  const { data: prefs } = useGetUserPreferences({
    query: { queryKey: getGetUserPreferencesQueryKey(), enabled: !!user, retry: false }
  });

  const updatePrefs = useUpdateUserPreferences();
  const logout = useLogout();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        removeToken();
        setLocation("/login");
      }
    });
  };

  if (userLoading) {
    return (
      <div className="min-h-screen bg-background px-4 sm:px-8 py-8">
        <div className="max-w-3xl mx-auto space-y-4">
          <Skeleton className="h-24 w-24 rounded-full" />
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">Vous devez etre connecte pour voir votre profil</p>
          <button
            onClick={() => setLocation("/login")}
            className="text-primary hover:underline text-sm"
          >
            Se connecter
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background px-4 sm:px-8 py-10">
      <div className="max-w-4xl mx-auto space-y-10">
        {/* Profile header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-5"
        >
          <Avatar className="w-20 h-20 border-2 border-primary/40 shadow-lg shadow-primary/20">
            <AvatarImage src={user.avatar || undefined} alt={user.username} />
            <AvatarFallback className="bg-secondary text-white text-2xl font-bold">
              {user.username.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-black text-white">{user.username}</h1>
            {user.email && <p className="text-sm text-muted-foreground">{user.email}</p>}
            <div className="flex items-center gap-1.5 mt-1">
              <div className="w-4 h-4 rounded-sm bg-[#5865F2] flex items-center justify-center">
                <svg width="10" height="8" viewBox="0 0 24 18" fill="white">
                  <path d="M20.317 1.492a19.825 19.825 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.566 18.566 0 0 0-5.487 0 12.36 12.36 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 1.492a.07.07 0 0 0-.032.027C.533 6.093-.32 10.555.099 14.961a.082.082 0 0 0 .031.055 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" />
                </svg>
              </div>
              <span className="text-xs text-muted-foreground">Discord connecte</span>
            </div>
          </div>

          <div className="ml-auto">
            <button
              data-testid="button-logout"
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-card border border-border hover:border-destructive/40 hover:bg-destructive/10 text-muted-foreground hover:text-destructive rounded-xl transition-all text-sm"
            >
              <LogOut className="w-4 h-4" />
              Deconnexion
            </button>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            { label: "En cours", value: progress?.filter(p => !p.completed).length || 0, icon: Clock },
            { label: "Termines", value: progress?.filter(p => p.completed).length || 0, icon: Shield },
            { label: "Ma liste", value: watchlist?.length || 0, icon: Bookmark },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-black text-white">{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Continue watching */}
        {progress && progress.filter(p => !p.completed).length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Continuer a regarder
            </h2>
            <div className="flex gap-3 overflow-x-auto pb-2 content-row">
              {progress.filter(p => !p.completed).map(p => (
                <ContentCard
                  key={p.id}
                  id={p.content.id}
                  title={p.content.title}
                  posterUrl={p.content.posterUrl}
                  year={p.content.year}
                  type={p.content.type}
                />
              ))}
            </div>
          </div>
        )}

        {/* Watchlist */}
        {watchlist && watchlist.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Bookmark className="w-5 h-5 text-secondary" />
              Ma liste
            </h2>
            <div className="flex gap-3 overflow-x-auto pb-2 content-row">
              {watchlist.map((item: any) => (
                <ContentCard
                  key={item.id}
                  id={item.id}
                  title={item.title}
                  posterUrl={item.posterUrl}
                  year={item.year}
                  type={item.type}
                />
              ))}
            </div>
          </div>
        )}

        {/* Preferences */}
        {prefs && (
          <div>
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5 text-muted-foreground" />
              Preferences
            </h2>
            <div className="bg-card border border-border rounded-xl divide-y divide-border">
              <div className="flex items-center justify-between px-5 py-4">
                <div>
                  <p className="text-sm font-medium text-white">Lecture automatique</p>
                  <p className="text-xs text-muted-foreground">Lancer automatiquement le prochain episode</p>
                </div>
                <Switch
                  checked={prefs.autoplay}
                  data-testid="switch-autoplay"
                  onCheckedChange={(checked) =>
                    updatePrefs.mutate({ data: { ...prefs, autoplay: checked } })
                  }
                />
              </div>
              <div className="flex items-center justify-between px-5 py-4">
                <div>
                  <p className="text-sm font-medium text-white">Sous-titres</p>
                  <p className="text-xs text-muted-foreground">Afficher les sous-titres par defaut</p>
                </div>
                <Switch
                  checked={prefs.subtitles}
                  data-testid="switch-subtitles"
                  onCheckedChange={(checked) =>
                    updatePrefs.mutate({ data: { ...prefs, subtitles: checked } })
                  }
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
