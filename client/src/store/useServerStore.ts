import { create } from 'zustand';

export interface Channel {
  id: string;
  name: string;
  type: string;
  serverId: string;
  categoryId?: string | null;
}

export interface Category {
  id: string;
  name: string;
  serverId: string;
  channels: Channel[];
}

export interface Server {
  id: string;
  name: string;
  imageUrl: string | null;
  inviteCode: string;
  channels: Channel[];
  categories: Category[];
  members?: any[];
  profileId: string;
}

export interface DMUser {
  id: string;
  user: {
    id: string;
    username: string;
    displayName?: string | null;
    imageUrl: string | null;
    status: 'online' | 'offline' | 'idle' | 'dnd';
  };
}

interface ServerState {
  servers: Server[];
  activeServer: Server | null;
  activeChannel: Channel | null;
  dms: DMUser[];
  activeDM: string | null;
  setServers: (servers: Server[]) => void;
  setDMs: (dms: DMUser[]) => void;
  setActiveServer: (server: Server | null) => void;
  setActiveChannel: (channel: Channel | null) => void;
  setActiveDM: (dmId: string | null) => void;
  addServer: (server: Server) => void;
  updateServer: (serverId: string, data: Partial<Server>) => void;
  deleteServer: (serverId: string) => void;
  removeServer: (serverId: string) => void;
  updateChannel: (channel: Channel) => void;
  deleteChannel: (channelId: string) => void;
  removeChannel: (channelId: string) => void;
  addChannel: (channel: Channel) => void;
  removeDM: (dmId: string) => void;
}

export const useServerStore = create<ServerState>((set) => ({
  servers: [],
  dms: [],
  activeServer: null,
  activeChannel: null,
  activeDM: 'friends',
  
  setServers: (servers) => set({ servers }),
  setDMs: (dms) => set({ dms }),
  setActiveServer: (server) => set({ 
    activeServer: server, 
    activeChannel: server?.channels?.[0] || null,
    activeDM: server ? null : 'friends' 
  }),
  setActiveChannel: (channel) => set({ activeChannel: channel }),
  setActiveDM: (activeDM) => set({ activeDM, activeServer: null, activeChannel: null }),
  addServer: (server) => set((state) => ({ servers: [...state.servers, server] })),
  updateServer: (serverId, data) => set((state) => {
    const updatedServers = state.servers.map(s => s.id === serverId ? { ...s, ...data } : s);
    const updatedActive = state.activeServer?.id === serverId ? { ...state.activeServer, ...data } : state.activeServer;
    return { servers: updatedServers, activeServer: updatedActive };
  }),
  deleteServer: (serverId) => set((state) => ({ servers: state.servers.filter(s => s.id !== serverId) })),
  removeServer: (serverId) => set((state) => ({ servers: state.servers.filter(s => s.id !== serverId) })),
  updateChannel: (channel) => set((state) => ({ servers: state.servers.map(s => s.id === channel.serverId ? { ...s, channels: s.channels.map(c => c.id === channel.id ? channel : c) } : s) })),
  deleteChannel: (channelId) => set((state) => ({ 
    servers: state.servers.map(s => ({ ...s, channels: s.channels.filter(c => c.id !== channelId) })) 
  })),
  removeChannel: (channelId) => set((state) => ({ 
    servers: state.servers.map(s => ({ ...s, channels: s.channels.filter(c => c.id !== channelId) })) 
  })),
  addChannel: (channel) => set((state) => ({
    servers: state.servers.map(s => s.id === channel.serverId ? { ...s, channels: [...s.channels, channel] } : s)
  })),
  removeDM: (dmId) => set((state) => ({
    dms: state.dms.filter(dm => dm.id !== dmId),
    activeDM: state.activeDM === dmId ? 'friends' : state.activeDM
  })),
}));
