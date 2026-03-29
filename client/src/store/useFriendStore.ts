import { create } from 'zustand';
import axios from 'axios';
import { useAuthStore } from './useAuthStore';

interface FriendUser {
  id: string;
  username: string;
  imageUrl: string | null;
  displayName: string | null;
}

interface Friendship {
  id: string;
  status: 'PENDING' | 'ACCEPTED' | 'BLOCKED';
  user1: FriendUser;
  user2: FriendUser;
}

interface FriendStore {
  friends: Friendship[];
  fetchFriends: () => Promise<void>;
  sendRequest: (targetUserId: string) => Promise<void>;
  acceptRequest: (friendshipId: string) => Promise<void>;
  rejectRequest: (friendshipId: string) => Promise<void>;
  removeFriend: (friendshipId: string) => Promise<void>;
}

export const useFriendStore = create<FriendStore>((set) => ({
  friends: [],
  fetchFriends: async () => {
    try {
      const { token } = useAuthStore.getState();
      const res = await axios.get('http://localhost:3001/api/friends', {
        headers: { Authorization: `Bearer ${token}` }
      });
      set({ friends: res.data });
    } catch (e) {
      console.error('Failed to fetch friends', e);
    }
  },
  sendRequest: async (targetUserId) => {
    try {
      const { token } = useAuthStore.getState();
      await axios.post('http://localhost:3001/api/friends/request', { targetUserId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Optionally re-fetch friends
      const { fetchFriends } = useFriendStore.getState();
      await fetchFriends();
    } catch (e) {
      console.error('Failed to send friend request', e);
    }
  },
  acceptRequest: async (friendshipId) => {
    try {
      const { token } = useAuthStore.getState();
      await axios.patch('http://localhost:3001/api/friends/accept', { friendshipId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const { fetchFriends } = useFriendStore.getState();
      await fetchFriends();
    } catch (e) {
      console.error('Failed to accept friend request', e);
    }
  },
  rejectRequest: async (friendshipId) => {
    try {
      const { token } = useAuthStore.getState();
      await axios.delete(`http://localhost:3001/api/friends/${friendshipId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const { fetchFriends } = useFriendStore.getState();
      await fetchFriends();
    } catch (e) {
      console.error('Failed to reject friend request', e);
    }
  },
  removeFriend: async (friendshipId) => {
    try {
      const { token } = useAuthStore.getState();
      await axios.delete(`http://localhost:3001/api/friends/${friendshipId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const { fetchFriends } = useFriendStore.getState();
      await fetchFriends();
    } catch (e) {
      console.error('Failed to remove friend', e);
    }
  }
}));
