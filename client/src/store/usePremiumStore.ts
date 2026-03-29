import { create } from 'zustand';

interface PremiumStatus {
  isPremium: boolean;
  tier: string | null;
  expiry: Date | null;
  storage: {
    used: number;
    limit: number;
    percentage: number;
  };
  badges: string[];
}

interface PremiumStore {
  status: PremiumStatus | null;
  fetchStatus: (token: string) => Promise<void>;
  activatePremium: (token: string, tier: string, duration: number) => Promise<void>;
}

export const usePremiumStore = create<PremiumStore>((set) => ({
  status: null,

  fetchStatus: async (token: string) => {
    try {
      const res = await fetch('http://localhost:3001/api/premium/status', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      set({ status: data });
    } catch (error) {
      console.error('Failed to fetch premium status:', error);
    }
  },

  activatePremium: async (token: string, tier: string, duration: number) => {
    try {
      const res = await fetch('http://localhost:3001/api/premium/activate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ tier, duration })
      });
      const data = await res.json();
      
      // Refresh status
      await usePremiumStore.getState().fetchStatus(token);
      
      return data;
    } catch (error) {
      console.error('Failed to activate premium:', error);
      throw error;
    }
  }
}));
