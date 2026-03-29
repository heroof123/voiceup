import { create } from 'zustand';

export interface PeerConnection {
  socketId: string;
  pc: RTCPeerConnection;
  stream?: MediaStream;
  userId?: string;
  username?: string;
  imageUrl?: string;
  isMuted?: boolean;
  isVideoOff?: boolean;
  isScreenSharing?: boolean;
}

interface WebRTCState {
  localStream: MediaStream | null;
  peers: Record<string, PeerConnection>;
  setLocalStream: (stream: MediaStream | null) => void;
  addPeer: (socketId: string, pc: RTCPeerConnection, userInfo?: { userId?: string; username?: string; imageUrl?: string }) => void;
  removePeer: (socketId: string) => void;
  setPeerStream: (socketId: string, stream: MediaStream) => void;
  updatePeerStatus: (socketId: string, status: { isMuted?: boolean, isVideoOff?: boolean, isScreenSharing?: boolean }) => void;
  setSpeaking: (socketId: string | 'local', isSpeaking: boolean) => void;
  clearPeers: () => void;
}

export const useWebRTC = create<WebRTCState>((set) => ({
  localStream: null,
  peers: {},
  setLocalStream: (stream) => set({ localStream: stream }),
  addPeer: (socketId, pc, userInfo) => set((state) => ({ 
    peers: { 
      ...state.peers, 
      [socketId]: { 
        socketId, 
        pc,
        userId: userInfo?.userId,
        username: userInfo?.username,
        imageUrl: userInfo?.imageUrl,
        isMuted: false,
        isVideoOff: false,
        isScreenSharing: false
      } 
    } 
  })),
  removePeer: (socketId) => set((state) => {
    const newPeers = { ...state.peers };
    if (newPeers[socketId]) {
      newPeers[socketId].pc.close();
      delete newPeers[socketId];
    }
    return { peers: newPeers };
  }),
  setPeerStream: (socketId, stream) => set((state) => ({
    peers: {
      ...state.peers,
      [socketId]: { ...state.peers[socketId], stream }
    }
  })),
  updatePeerStatus: (socketId, status) => set((state) => ({
    peers: {
      ...state.peers,
      [socketId]: state.peers[socketId] ? { ...state.peers[socketId], ...status } : state.peers[socketId]
    }
  })),
  setSpeaking: (socketId, isSpeaking) => set((state) => {
    if (socketId === 'local') {
        // We might want to store local isSpeaking in a separate property if needed, 
        // but for now we can rely on local state in VoiceChannel or add a field here.
        return { ...state }; 
    }
    if (!state.peers[socketId]) return state;
    return {
      peers: {
        ...state.peers,
        [socketId]: { ...state.peers[socketId], isSpeaking }
      }
    };
  }),
  clearPeers: () => set((state) => {
    Object.values(state.peers).forEach(p => p.pc.close());
    return { peers: {} };
  })
}));
