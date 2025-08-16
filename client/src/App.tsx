import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Inbox from "@/pages/inbox";
import Notifications from "@/pages/notifications";
import Settings from "@/pages/settings";
import Profile from "@/pages/profile";
import SearchMates from "@/pages/search-mates";
import NotFound from "@/pages/not-found";
import Navigation from "@/components/layout/navigation";
import Sidebar from "@/components/layout/sidebar";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Navigation />
          <Sidebar />
          <main className="md:ml-64 pb-16 md:pb-0 min-h-screen">
            <Route path="/" component={Home} />
            <Route path="/inbox" component={Inbox} />
            <Route path="/notifications" component={Notifications} />
            <Route path="/settings" component={Settings} />
            <Route path="/profile" component={Profile} />
            <Route path="/search" component={SearchMates} />
          </main>
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="bg-gradient-to-br from-blue-50 to-indigo-100 font-inter min-h-screen">
          <Toaster />
          <Router />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
