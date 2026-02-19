import { Sidebar } from "@/components/Sidebar";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { usePages } from "@/hooks/use-local-storage";
import { Plus, FileText, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const { sidebarOpen, toggleSidebar } = useStore();
  const { createPage, pages } = usePages();
  const [, setLocation] = useLocation();

  const handleCreatePage = async () => {
    const id = await createPage();
    setLocation(`/page/${id}`);
  };

  const recentPages = pages?.slice(0, 3) || [];

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 h-full flex flex-col items-center justify-center p-6 transition-all duration-300 relative bg-dot-pattern">
        
        {/* Toggle button if sidebar closed */}
        {!sidebarOpen && (
          <Button 
            variant="ghost" 
            size="icon" 
            className="absolute top-4 left-4"
            onClick={toggleSidebar}
          >
            <FileText className="h-5 w-5" />
          </Button>
        )}

        <div className="max-w-md w-full text-center space-y-8 animate-in fade-in zoom-in-95 duration-500">
          <div className="space-y-2">
            <div className="w-16 h-16 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center mx-auto shadow-xl shadow-primary/20 mb-6">
              <FileText className="h-8 w-8" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Welcome to Notes</h1>
            <p className="text-muted-foreground">
              A minimal, offline-first workspace for your thoughts. 
              Everything is saved locally to your device instantly.
            </p>
          </div>

          <div className="space-y-3">
             <Button 
               onClick={handleCreatePage}
               size="lg" 
               className="w-full h-12 text-base shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all hover:-translate-y-0.5"
              >
               <Plus className="mr-2 h-5 w-5" />
               Create New Page
             </Button>
          </div>

          {recentPages.length > 0 && (
            <div className="pt-8 border-t border-border/40">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">Jump back in</h3>
              <div className="space-y-2 text-left">
                {recentPages.map(page => (
                  <div 
                    key={page.id}
                    onClick={() => setLocation(`/page/${page.id}`)}
                    className="p-3 rounded-xl bg-card border border-border/50 hover:border-primary/20 hover:bg-primary/5 cursor-pointer transition-all flex items-center justify-between group"
                  >
                    <span className="font-medium truncate">{page.title || "Untitled"}</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
