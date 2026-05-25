import { Link, useLocation } from "wouter";
import { useEffect } from "react";
import { usePages } from "@/hooks/use-local-storage";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { 
  Plus, 
  FileText, 
  MoreHorizontal, 
  Trash2, 
  PanelLeftClose, 
  PanelLeft,
  Search,
  Settings,
  Star
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDistanceToNow } from "date-fns";

export function Sidebar() {
  const [location, setLocation] = useLocation();
  const { pages, createPage, deletePage, updatePage } = usePages();
  const { sidebarOpen, toggleSidebar, setSidebarOpen } = useStore();
  const isMobile = useIsMobile();

  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [isMobile, setSidebarOpen]);

  const handleCreatePage = async () => {
    const newPageId = await createPage();
    if (isMobile) {
      setSidebarOpen(false);
    }
    setLocation(`/page/${newPageId}`);
  };

  const handleDeletePage = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    e.preventDefault();
    if (confirm("Are you sure you want to delete this page?")) {
      await deletePage(id);
      if (location === `/page/${id}`) {
        setLocation("/");
      }
    }
  };

  const handleToggleFavorite = async (e: React.MouseEvent, id: string, current: boolean) => {
    e.stopPropagation();
    e.preventDefault();
    await updatePage(id, { isFavorite: !current });
  };

  if (!sidebarOpen) {
    return <NotionSidebarTrigger onClick={toggleSidebar} />;
  }

  const favorites = pages?.filter(p => p.isFavorite) || [];
  const others = pages?.filter(p => !p.isFavorite) || [];

  return (
    <>
      {isMobile && (
        <button
          aria-label="Close sidebar"
          className="fixed inset-0 z-40 bg-background/40 backdrop-blur-[1px] md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={cn(
        "z-50 h-dvh w-[82vw] max-w-64 bg-muted/95 border-r border-border/50 flex flex-col shrink-0 transition-all duration-300 ease-in-out md:static md:h-screen md:w-64 md:bg-muted/30",
        isMobile && "fixed inset-y-0 left-0 shadow-2xl"
      )}>
      {/* Header */}
      <div className="p-3 flex items-center justify-between group">
        <div className="flex items-center gap-2 px-2 py-1 text-sm font-semibold text-foreground/80 rounded-md hover:bg-muted/50 cursor-pointer transition-colors w-full">
          <div className="w-5 h-5 rounded bg-primary/10 flex items-center justify-center text-primary text-xs">N</div>
          <span>Notion </span>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={toggleSidebar}
        >
          <PanelLeftClose className="h-4 w-4" />
        </Button>
      </div>

      {/* Quick Actions */}
      <div className="px-3 pb-2 space-y-1">
        <Button variant="ghost" size="sm" className="w-full justify-start text-muted-foreground font-normal px-2 h-8">
          <Search className="mr-2 h-4 w-4" />
          Search
        </Button>
        <Button variant="ghost" size="sm" className="w-full justify-start text-muted-foreground font-normal px-2 h-8">
          <Settings className="mr-2 h-4 w-4" />
          Settings
        </Button>
        <Button 
          onClick={handleCreatePage}
          variant="ghost" 
          size="sm" 
          className="w-full justify-start text-muted-foreground font-normal px-2 h-8 hover:bg-primary/5 hover:text-primary"
        >
          <Plus className="mr-2 h-4 w-4" />
          New Page
        </Button>
      </div>

      {/* Page List */}
      <ScrollArea className="flex-1 px-3">
        
        {/* Favorites Section */}
        {favorites.length > 0 && (
          <div className="mb-4">
            <h3 className="text-xs font-semibold text-muted-foreground/50 px-2 py-1 mb-1 uppercase tracking-wider">Favorites</h3>
            <div className="space-y-0.5">
              {favorites.map(page => (
                <PageItem 
                  key={page.id} 
                  page={page} 
                  isActive={location === `/page/${page.id}`}
                  onNavigate={() => isMobile && setSidebarOpen(false)}
                  onDelete={(e) => handleDeletePage(e, page.id)}
                  onFavorite={(e) => handleToggleFavorite(e, page.id, page.isFavorite)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Private Pages Section */}
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-muted-foreground/50 px-2 py-1 mb-1 uppercase tracking-wider">Private</h3>
          <div className="space-y-0.5">
            {others.map(page => (
              <PageItem 
                key={page.id} 
                page={page} 
                isActive={location === `/page/${page.id}`}
                onNavigate={() => isMobile && setSidebarOpen(false)}
                onDelete={(e) => handleDeletePage(e, page.id)}
                onFavorite={(e) => handleToggleFavorite(e, page.id, page.isFavorite)}
              />
            ))}
            {others.length === 0 && favorites.length === 0 && (
              <div className="px-2 py-4 text-xs text-muted-foreground text-center italic">
                No pages yet. Create one to get started.
              </div>
            )}
          </div>
        </div>
      </ScrollArea>
      </aside>
    </>
  );
}

export function NotionSidebarTrigger({
  className,
  onClick,
}: {
  className?: string;
  onClick: () => void;
}) {
  return (
    <Button
      aria-label="Open sidebar"
      variant="ghost"
      size="icon"
      className={cn(
        "fixed top-4 left-4 z-50 h-10 w-10 rounded-xl border border-border/70 bg-background/95 text-foreground shadow-lg shadow-black/5 backdrop-blur transition-all hover:-translate-y-0.5 hover:border-primary/20 hover:bg-background hover:shadow-xl",
        className
      )}
      onClick={onClick}
    >
      <span className="relative flex h-6 w-6 items-center justify-center rounded-md border border-foreground/15 bg-foreground text-[13px] font-bold leading-none text-background shadow-sm">
        N
        <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border border-background bg-emerald-400" />
        <PanelLeft className="absolute -bottom-1.5 -right-1.5 h-3.5 w-3.5 rounded-sm bg-background p-0.5 text-foreground shadow-sm" />
      </span>
    </Button>
  );
}

function PageItem({ page, isActive, onNavigate, onDelete, onFavorite }: { 
  page: any, 
  isActive: boolean, 
  onNavigate?: () => void,
  onDelete: (e: React.MouseEvent) => void,
  onFavorite: (e: React.MouseEvent) => void
}) {
  return (
    <Link href={`/page/${page.id}`} className="block group" onClick={onNavigate}>
      <div className={cn(
        "flex items-center justify-between px-2 py-1.5 rounded-md text-sm transition-colors",
        isActive 
          ? "bg-muted text-foreground font-medium" 
          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
      )}>
        <div className="flex items-center gap-2 overflow-hidden">
          <FileText className="h-4 w-4 shrink-0 opacity-70" />
          <span className="truncate">{page.title || "Untitled"}</span>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-5 w-5 opacity-0 group-hover:opacity-100 focus:opacity-100 -mr-1"
            >
              <MoreHorizontal className="h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-40">
            <DropdownMenuItem onClick={onFavorite}>
              <Star className={cn("mr-2 h-4 w-4", page.isFavorite && "fill-yellow-400 text-yellow-400")} />
              {page.isFavorite ? "Remove from Favorites" : "Add to Favorites"}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <div className="px-2 py-1.5 text-xs text-muted-foreground">
              Last edited {formatDistanceToNow(page.updatedAt)} ago
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              className="text-destructive focus:text-destructive focus:bg-destructive/10"
              onClick={onDelete}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Link>
  );
}
