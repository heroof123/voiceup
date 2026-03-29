import { create } from 'zustand';
import axios from 'axios';
import { useAuthStore } from './useAuthStore';

const API_URL = 'http://localhost:3001';

export interface Reaction {
  id: string;
  emoji: string;
  userId: string;
  messageId: string;
  user: {
    id: string;
    username: string;
    imageUrl: string | null;
  };
}

export interface Message {
  id: string;
  content: string;
  createdAt: string;
  member: {
    id: string;
    profile: {
      id: string;
      username: string;
      imageUrl: string | null;
    }
  };
  dmId?: string;
}

interface ChatState {
  messages: Message[];
  dms: any[];
  dmMessages: Record<string, Message[]>;
  activeDM: string | null;
  typingUsers: Record<string, string[]>;
  unreadCounts: Record<string, number>;
  
  setMessages: (messages: Message[]) => void;
  fetchMessages: (channelId: string) => Promise<void>;
  sendMessage: (channelId: string, content: string) => Promise<void>;
  fetchDMs: () => Promise<void>;
  addDM: (dm: any) => void;
  removeDM: (dmId: string) => void;
  fetchDMMessages: (dmId: string) => Promise<void>;
  sendDM: (dmId: string, content: string) => Promise<void>;
  setActiveDM: (dmId: string | null) => void;
  setTyping: (id: string, username: string, isTyping: boolean) => void;
  getSocket: (token: string) => any;
  addMessage: (message: Message) => void;
  editMessage: (messageId: string, content: string) => void;
  deleteMessage: (messageId: string) => void;
  updateReactions: (messageId: string, reactions: Reaction[]) => void;
  incrementUnread: (id: string) => void;
  clearUnread: (id: string) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  dms: [],
  dmMessages: {},
  activeDM: null,
  typingUsers: {},
  unreadCounts: {},

  setMessages: (messages) => set({ messages }),
  fetchMessages: async (channelId) => {
    try {
      const token = useAuthStore.getState().token;
      const res = await axios.get(`${API_URL}/api/messages/${channelId}`, { headers: { Authorization: `Bearer ${token}` } });
      set({ messages: res.data });
    } catch(e) { console.error('fetchMessages error:', e); }
  },
  sendMessage: async (channelId, content) => {
    try {
      const token = useAuthStore.getState().token;
      await axios.post(`${API_URL}/api/messages`, { channelId, content }, { headers: { Authorization: `Bearer ${token}` } });
    } catch(e) { console.error('sendMessage error:', e); }
  },
  fetchDMs: async () => {
    try {
      const token = useAuthStore.getState().token;
      const res = await axios.get(`${API_URL}/api/dms`, { headers: { Authorization: `Bearer ${token}` } });
      set({ dms: res.data });
    } catch(e) { console.error('fetchDMs error:', e); }
  },
  addDM: (dm) => set((state) => ({ dms: [...state.dms, dm] })),
  removeDM: (dmId) => set((state) => ({ dms: state.dms.filter(d => d.id !== dmId) })),
  fetchDMMessages: async (dmId) => {
    try {
      const token = useAuthStore.getState().token;
      const res = await axios.get(`${API_URL}/api/dms/${dmId}/messages`, { headers: { Authorization: `Bearer ${token}` } });
      set((state) => ({ dmMessages: { ...state.dmMessages, [dmId]: res.data } }));
    } catch(e) { console.error('fetchDMMessages error:', e); }
  },
  sendDM: async (dmId, content) => {
    try {
      const token = useAuthStore.getState().token;
      await axios.post(`${API_URL}/api/dms/${dmId}/messages`, { content }, { headers: { Authorization: `Bearer ${token}` } });
    } catch(e) { console.error('sendDM error:', e); }
  },
  setActiveDM: (dmId) => set({ activeDM: dmId }),
  setTyping: (id, username, isTyping) => set((state) => {
      const currentTyping = state.typingUsers[id] || [];
      const newTyping = isTyping ? [...new Set([...currentTyping, username])] : currentTyping.filter(u => u !== username);
      return { typingUsers: { ...state.typingUsers, [id]: newTyping } };
  }),
  getSocket: () => currentSocket,
  
  addMessage: (message) => set((state) => {
      // Check if it's a DM message or Channel message
      if (message.dmId) {
          const dmId = message.dmId;
          const current = state.dmMessages[dmId] || [];
          return { dmMessages: { ...state.dmMessages, [dmId]: [...current, message] } };
      }
      return { messages: [...state.messages, message] };
  }),
  editMessage: (messageId, content) => set((state) => ({
    messages: state.messages.map(m => m.id === messageId ? { ...m, content } : m)
  })),
  deleteMessage: (messageId) => set((state) => ({
    messages: state.messages.filter(m => m.id !== messageId)
  })),
  updateReactions: (messageId, reactions) => set((state) => ({
    messages: state.messages.map(m => m.id === messageId ? { ...m, reactions } : m)
  })),
  incrementUnread: (id) => set((state) => ({
    unreadCounts: { ...state.unreadCounts, [id]: (state.unreadCounts[id] || 0) + 1 }
  })),
  clearUnread: (id) => set((state) => ({
    unreadCounts: { ...state.unreadCounts, [id]: 0 }
  })),
}));

let currentSocket: any = null;
export const initializeSocket = (token: string) => {
    if (currentSocket) return;
    import('socket.io-client').then(({ io }) => {
        currentSocket = io(API_URL, { auth: { token } });
        currentSocket.on('new-message', (msg: any) => {
            useChatStore.getState().addMessage(msg);
        });
        currentSocket.on('new-dm-message', (msg: any) => {
            useChatStore.getState().addMessage({ ...msg, dmId: msg.dmId });
        });
    });
};
