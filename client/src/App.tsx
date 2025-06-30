import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Host from "@/pages/host";
import Guest from "@/pages/guest";
import MobileHost from "@/pages/mobile-host";
import GuestLanding from "@/pages/guest-landing";

function Router() {
  return (
    <Switch>
      <Route path="/" component={GuestLanding} />
      <Route path="/mobile-host" component={MobileHost} />
      <Route path="/host" component={Host} />
      <Route path="/guest" component={Guest} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
