import { create } from 'zustand';

interface AppState {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  
  // Sync Status
  isSyncing: boolean;
  setIsSyncing: (isSyncing: boolean) => void;
  lastSyncTime: Date | null;
  setLastSyncTime: (date: Date) => void;
}

export const useStore = create<AppState>((set) => ({
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  
  isSyncing: false,
  setIsSyncing: (isSyncing) => set({ isSyncing }),
  lastSyncTime: null,
  setLastSyncTime: (date) => set({ lastSyncTime: date }),
}));
