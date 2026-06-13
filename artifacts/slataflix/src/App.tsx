import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import Home from "@/pages/Home";
import Browse from "@/pages/Browse";
import Watch from "@/pages/Watch";
import ContentDetail from "@/pages/ContentDetail";
import Login from "@/pages/Login";
import AuthCallback from "@/pages/AuthCallback";
import Profile from "@/pages/Profile";
import NotFound from "@/pages/not-found";

import Navbar from "@/components/layout/Navbar";

const queryClient = new QueryClient();

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/auth/discord/callback" component={AuthCallback} />
      
      <Route path="/">
        <Layout><Home /></Layout>
      </Route>
      <Route path="/browse">
        <Layout><Browse /></Layout>
      </Route>
      <Route path="/watch/:id">
        <Layout><Watch /></Layout>
      </Route>
      <Route path="/content/:id">
        <Layout><ContentDetail /></Layout>
      </Route>
      <Route path="/profile">
        <Layout><Profile /></Layout>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
