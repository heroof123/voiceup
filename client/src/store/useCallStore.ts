import { create } from 'zustand';

interface ScreenShareRequest {
  fromSocketId: string;
  fromUsername: string;
  fromImageUrl?: string;
}

interface CallStore {
  status: 'idle' | 'calling' | 'connected';
  withVideo: boolean;
  targetDMId: string | null;
  isScreenSharing: boolean;
  screenShareRequests: Record<string, ScreenShareRequest>;
  activeScreenShareId: string | null;
  activeCallTimeout?: ReturnType<typeof setTimeout> | null;
  startCall: (targetId: string, withVideo: boolean) => void;
  endCall: () => void;
  connectCall: () => void;
  setScreenSharing: (isSharing: boolean) => void;
  addScreenShareRequest: (socketId: string, request: ScreenShareRequest) => void;
  removeScreenShareRequest: (socketId: string) => void;
  setActiveScreenShare: (socketId: string | null) => void;
}

export const useCallStore = create<CallStore>((set, get) => ({
  status: 'idle',
  withVideo: false,
  targetDMId: null,
  isScreenSharing: false,
  screenShareRequests: {},
  activeScreenShareId: null,

  startCall: (targetId, withVideo) => {
    const state = get();
    if (state.activeCallTimeout) {
      clearTimeout(state.activeCallTimeout);
    }

    const timeoutId = setTimeout(() => {
      const currentState = get();
      if (currentState.status === 'calling') {
        currentState.connectCall();
      } else {
        if (currentState.status !== 'connected') {
          get().endCall();
        }
      }
    }, 3000);

    set({ 
      status: 'calling', 
      withVideo,
      targetDMId: targetId,
      activeCallTimeout: timeoutId
    });
  },

  endCall: () => {
    const state = get();
    if (state.activeCallTimeout) {
      clearTimeout(state.activeCallTimeout);
    }
    set({ status: 'idle', targetDMId: null, activeCallTimeout: null, isScreenSharing: false, screenShareRequests: {}, activeScreenShareId: null });
  },

  connectCall: () => {
    set({ status: 'connected', activeCallTimeout: null });
  },

  setScreenSharing: (isScreenSharing) => set({ isScreenSharing }),

  addScreenShareRequest: (socketId, request) => set((state) => ({
    screenShareRequests: { ...state.screenShareRequests, [socketId]: request }
  })),

  removeScreenShareRequest: (socketId) => set((state) => {
    const newRequests = { ...state.screenShareRequests };
    delete newRequests[socketId];
    return { screenShareRequests: newRequests };
  }),

  setActiveScreenShare: (socketId) => set({ activeScreenShareId: socketId })
}));
