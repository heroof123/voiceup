import { create } from 'zustand';

interface Theme {
  id: string;
  name: string;
  description: string | null;
  colors: string;
  fonts: string | null;
  preview: string | null;
  price: number;
  isPremium: boolean;
  downloads: number;
  rating: number;
  isPublic: boolean;
  isVerified: boolean;
  author: {
    id: string;
    username: string;
    imageUrl: string | null;
    isPremium: boolean;
  };
  createdAt: string;
}

interface ThemeStore {
  themes: Theme[];
  myThemes: Theme[];
  purchasedThemes: Theme[];
  activeTheme: Theme | null;
  
  fetchThemes: (sort?: string, search?: string) => Promise<void>;
  fetchMyThemes: (token: string) => Promise<void>;
  fetchPurchasedThemes: (token: string) => Promise<void>;
  createTheme: (token: string, data: any) => Promise<void>;
  purchaseTheme: (token: string, themeId: string) => Promise<void>;
  applyTheme: (theme: Theme) => void;
}

export const useThemeStore = create<ThemeStore>((set, get) => ({
  themes: [],
  myThemes: [],
  purchasedThemes: [],
  activeTheme: null,

  fetchThemes: async (sort = 'popular', search = '') => {
    try {
      const params = new URLSearchParams({ sort, search });
      const res = await fetch(`http://localhost:3001/api/themes?${params}`);
      const data = await res.json();
      set({ themes: data });
    } catch (error) {
      console.error('Failed to fetch themes:', error);
    }
  },

  fetchMyThemes: async (token: string) => {
    try {
      const res = await fetch('http://localhost:3001/api/themes/my-themes', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      set({ myThemes: data });
    } catch (error) {
      console.error('Failed to fetch my themes:', error);
    }
  },

  fetchPurchasedThemes: async (token: string) => {
    try {
      const res = await fetch('http://localhost:3001/api/themes/purchased', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      set({ purchasedThemes: data });
    } catch (error) {
      console.error('Failed to fetch purchased themes:', error);
    }
  },

  createTheme: async (token: string, themeData: any) => {
    try {
      const res = await fetch('http://localhost:3001/api/themes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(themeData)
      });
      const data = await res.json();
      
      // Refresh my themes
      await get().fetchMyThemes(token);
      
      return data;
    } catch (error) {
      console.error('Failed to create theme:', error);
      throw error;
    }
  },

  purchaseTheme: async (token: string, themeId: string) => {
    try {
      const res = await fetch(`http://localhost:3001/api/themes/${themeId}/purchase`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error);
      }
      
      // Refresh purchased themes
      await get().fetchPurchasedThemes(token);
    } catch (error) {
      console.error('Failed to purchase theme:', error);
      throw error;
    }
  },

  applyTheme: (theme: Theme) => {
    try {
      const colors = JSON.parse(theme.colors);
      
      // Apply CSS variables
      const root = document.documentElement;
      Object.entries(colors).forEach(([key, value]) => {
        root.style.setProperty(`--theme-${key}`, value as string);
      });
      
      set({ activeTheme: theme });
      localStorage.setItem('activeTheme', theme.id);
    } catch (error) {
      console.error('Failed to apply theme:', error);
    }
  }
}));
