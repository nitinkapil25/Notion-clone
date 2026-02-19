import { useEffect, useState } from "react";
import { useRoute } from "wouter";
import { usePage, usePages } from "@/hooks/use-local-storage";
import { Sidebar } from "@/components/Sidebar";
import { Editor } from "@/components/Editor";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Star, Clock, CloudOff, Cloud, Menu } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useDebouncedCallback } from "use-debounce";
import { Skeleton } from "@/components/ui/skeleton";

export default function PageDetail() {
  const [, params] = useRoute("/page/:id");
  const id = params?.id || "";
  
  const page = usePage(id);
  const { updatePage } = usePages();
  const { sidebarOpen, toggleSidebar } = useStore();
  
  const [title, setTitle] = useState("");
  
  useEffect(() => {
    if (page) {
      setTitle(page.title);
    }
  }, [page?.title]); // Only update if DB title changes significantly or on first load

  const debouncedUpdateTitle = useDebouncedCallback((newTitle: string) => {
    updatePage(id, { title: newTitle || "Untitled" });
  }, 500);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    debouncedUpdateTitle(newTitle);
  };

  if (!page && id) {
    return (
      <div className="flex h-screen bg-background text-foreground">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-bold">Page not found</h2>
            <p className="text-muted-foreground">This page might have been deleted.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <Sidebar />
      
      <main className={cn(
        "flex-1 h-full overflow-y-auto transition-all duration-300 relative",
        // sidebarOpen ? "ml-0" : "ml-0" // Handled by flex layout
      )}>
        
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border/40 px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {!sidebarOpen && (
              <Button variant="ghost" size="icon" onClick={toggleSidebar} className="mr-2">
                <Menu className="h-5 w-5" />
              </Button>
            )}
            
            <div className="flex items-center text-sm text-muted-foreground gap-2">
              <span className="opacity-50">Notes</span>
              <span className="opacity-30">/</span>
              <span className="font-medium text-foreground truncate max-w-[200px]">
                {page?.title || "Untitled"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
             <div className="text-xs text-muted-foreground mr-2 flex items-center gap-1.5">
               {page?.isSynced ? (
                 <><Cloud className="h-3 w-3" /> Synced</>
               ) : (
                 <><CloudOff className="h-3 w-3" /> Saved locally</>
               )}
             </div>
             
             {page && (
               <>
                 <span className="text-xs text-muted-foreground hidden sm:inline-block">
                   Edited {formatDistanceToNow(page.updatedAt)} ago
                 </span>
                 <Button 
                   variant="ghost" 
                   size="icon" 
                   className={cn("h-8 w-8", page.isFavorite && "text-yellow-500")}
                   onClick={() => updatePage(id, { isFavorite: !page.isFavorite })}
                 >
                   <Star className={cn("h-4 w-4", page.isFavorite && "fill-current")} />
                 </Button>
               </>
             )}
          </div>
        </header>

        {/* Page Content */}
        <div className="px-4 sm:px-12 md:px-20 py-12 max-w-5xl mx-auto animate-in fade-in duration-500 slide-in-from-bottom-4">
          
          {/* Title Area */}
          <div className="group mb-8 relative">
            {!page ? (
              <Skeleton className="h-12 w-3/4 mb-4" />
            ) : (
              <Input
                value={title}
                onChange={handleTitleChange}
                placeholder="Untitled"
                className="text-4xl font-bold border-none shadow-none px-0 focus-visible:ring-0 placeholder:text-muted-foreground/30 h-auto py-2 bg-transparent"
              />
            )}
            <div className="h-[1px] w-full bg-border/40 mt-2" />
          </div>

          {/* Editor Area */}
          {page && <Editor pageId={id} />}

        </div>
      </main>
    </div>
  );
}
