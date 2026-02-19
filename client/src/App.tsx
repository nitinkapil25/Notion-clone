import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import PageDetail from "@/pages/PageDetail";
import { useEffect } from "react";
import { db } from "@/lib/db";

// Background sync worker (simplified for MVP)
// In a real app, this would be a Web Worker or service worker
function SyncManager() {
  useEffect(() => {
    const interval = setInterval(() => {
      // Future implementation: Check db.syncQueue and push to API
      // For now, this is just a placeholder for the architecture
      // console.log("Checking for sync...");
    }, 10000); // Check every 10s

    return () => clearInterval(interval);
  }, []);
  
  return null;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/page/:id" component={PageDetail} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SyncManager />
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
