import { create } from 'zustand';

interface User {
  id: string;
  username: string;
  email: string;
  imageUrl: string | null;
  bannerUrl?: string | null;
  themeColor?: string;
  bio?: string;
  customStatus?: string;
  steamUrl?: string;
  spotifyUrl?: string;
  isFounder?: boolean;
  isEarlySupporter?: boolean;
  isPremium?: boolean;
}

interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  updateAvatar: (imageUrl: string) => void;
  updateProfile: (updates: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: JSON.parse(localStorage.getItem('user') || JSON.stringify({
    id: 'demo-user-1',
    username: 'GuestUser',
    email: 'guest@voiceup.app',
    imageUrl: null,
    bannerUrl: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?q=80&w=1000',
    themeColor: '#5865F2',
    bio: 'Coding the future, one line at a time. 🚀\nI love building WebRTC apps!',
    customStatus: '🌙 Dreaming in Code',
    isFounder: true,
    isEarlySupporter: true,
    isPremium: true,
    steamUrl: 'voiceup_dev',
    spotifyUrl: 'voiceup_music'
  })),
  token: localStorage.getItem('token') || 'demo-token',
  setAuth: (user, token) => {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
    set({ user, token });
  },
  logout: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    set({ user: null, token: null });
  },
  updateAvatar: (imageUrl) =>
    set((state) => {
      if (!state.user) return state;
      const updatedUser = { ...state.user, imageUrl };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      return { user: updatedUser };
    }),
  updateProfile: (updates) =>
    set((state) => {
      if (!state.user) return state;
      const updatedUser = { ...state.user, ...updates };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      return { user: updatedUser };
    })
}));
