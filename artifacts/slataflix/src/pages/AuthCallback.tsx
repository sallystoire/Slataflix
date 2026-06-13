import { useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { useDiscordCallback } from "@workspace/api-client-react";
import { setToken } from "@/lib/auth";
import { Film, Loader2 } from "lucide-react";

export default function AuthCallback() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const code = params.get("code");
  const [, setLocation] = useLocation();

  const callback = useDiscordCallback(
    { code: code || "" },
    {
      query: {
        enabled: !!code,
        queryKey: ["discordCallback", code],
        retry: false,
      }
    }
  );

  useEffect(() => {
    if (callback.data) {
      setToken(callback.data.token);
      setLocation("/");
    }
  }, [callback.data]);

  useEffect(() => {
    if (callback.error) {
      setLocation("/login");
    }
  }, [callback.error]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6">
      <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center">
        <Film className="w-8 h-8 text-primary-foreground" />
      </div>
      <div className="flex items-center gap-3 text-muted-foreground">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>Connexion en cours...</span>
      </div>
    </div>
  );
}
