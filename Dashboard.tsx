import React, { useRef, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';
import { useServerStore } from '../store/useServerStore';
import { useChatStore } from '../store/useChatStore';
import { useCallStore } from '../store/useCallStore';
import { Camera, LogOut, Loader2, Plus, Hash, Volume2, Sparkles, Crown, Image as ImageIcon, Settings2, Palette, Phone, Video, PhoneOff, Download, Trash2, SmilePlus, Zap, Compass } from 'lucide-react';
import VoiceChannel from '../components/VoiceChannel';
import FriendsTab from '../components/FriendsTab';
import UserProfileModal from '../components/UserProfileModal';
import ContextMenu from '../components/ContextMenu';
import MembersSidebar from '../components/MembersSidebar';
import EmojiPicker, { Theme as EmojiTheme } from 'emoji-picker-react';
import MessageItem from '../components/MessageItem';
import ServerDiscovery from '../components/ServerDiscovery';
import ImageModal from '../components/ImageModal';
import PremiumModal from '../components/PremiumModal';
import ThemeMarketplace from '../components/ThemeMarketplace';
import { audio } from '../utils/AudioEngine';
import { useNavigate } from 'react-router-dom';
import { io, Socket } from 'socket.io-client';
import { useFriendStore } from '../store/useFriendStore';

const API_URL = 'http://localhost:3001';
const SOCKET_URL = 'http://localhost:3001';

export default function Dashboard() {
  const { user, token, logout, updateAvatar, updateProfile } = useAuthStore();
  const { 
    servers, activeServer, activeChannel, dms, activeDM, 
    setServers, setActiveServer, setActiveChannel, setActiveDM, 
    addServer, removeDM, updateServer, deleteServer, updateChannel, deleteChannel 
  } = useServerStore();
  const { messages, setMessages, clearUnread, unreadCounts } = useChatStore();
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileUploadRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [viewingProfileId, setViewingProfileId] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, type: 'channel' | 'dm' | 'member' | 'server', data: any } | null>(null);
  const [editBio, setEditBio] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [editTheme, setEditTheme] = useState('');
  const [editSteam, setEditSteam] = useState('');
  const [editSpotify, setEditSpotify] = useState('');
  const [showServerModal, setShowServerModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [activeMessageForEmoji, setActiveMessageForEmoji] = useState<string | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [serverName, setServerName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [dmMessageInput, setDmMessageInput] = useState('');
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [activeHeaderTab, setActiveHeaderTab] = useState('Mesajlar');
  const [isEditingChannelName, setIsEditingChannelName] = useState(false);
  const [editChannelNameTemp, setEditChannelNameTemp] = useState('');
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(240);
  const [isResizing, setIsResizing] = useState(false);
  const [isCallExpanded, setIsCallExpanded] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [showThemeMarketplace, setShowThemeMarketplace] = useState(false);
  const [showCreateChannelModal, setShowCreateChannelModal] = useState(false);
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelType, setNewChannelType] = useState<'TEXT' | 'VOICE' | 'VIDEO'>('TEXT');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | undefined>(undefined);
  
  const [showServerSettings, setShowServerSettings] = useState(false);
  const [showChannelSettings, setShowChannelSettings] = useState(false);
  const [editingChannel, setEditingChannel] = useState<any>(null);
  const [editingServerName, setEditingServerName] = useState('');
  const [editingChannelName, setEditingChannelName] = useState('');
  const [socket, setSocket] = useState<Socket | null>(null);
  const [typingUsers, setTypingUsers] = useState<Record<string, boolean>>({});
  const { friends, fetchFriends } = useFriendStore();
  const { setDMs } = useServerStore();
  
  const navigate = useNavigate();
  // Call state is now in useCallStore
  const { status: dmCallState, withVideo: callWithVideo, targetDMId, isScreenSharing, startCall, endCall } = useCallStore();

  // Handle ESC key for modals
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setViewingProfileId(null);
        setShowServerModal(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  // Socket Connection setup
  useEffect(() => {
    if (!token) return;
    const newSocket = io(SOCKET_URL, { auth: { token } });
    setSocket(newSocket);
    
    newSocket.on('new-message', (msg) => {
      const state = useChatStore.getState();
      const currentChannel = useServerStore.getState().activeChannel;
      if (currentChannel?.id === msg.channelId) {
        state.addMessage(msg);
      } else {
        state.incrementUnread(msg.channelId);
        // Desktop notification
        if (Notification.permission === 'granted') {
          new Notification(`#${msg.channelId}`, { body: `${msg.member?.profile?.username}: ${msg.content}`, silent: true });
        }
      }
    });

    newSocket.on('message-edited', (msg) => {
      useChatStore.getState().editMessage(msg.id, msg.content);
    });

    newSocket.on('message-deleted', ({ messageId }: { messageId: string }) => {
      useChatStore.getState().deleteMessage(messageId);
    });

    newSocket.on('reaction-updated', ({ messageId, reactions }: { messageId: string, reactions: any[] }) => {
      useChatStore.getState().updateReactions(messageId, reactions);
    });

    newSocket.on('new-dm', (dm) => {
      // If we are currently viewing this DM, add it to messages
      const isRelevant = (dm.senderId === user?.id && dm.receiverId === activeDM) || 
                         (dm.senderId === activeDM && dm.receiverId === user?.id);
      
      if (isRelevant) {
        const chatMsg = {
          id: dm.id,
          content: dm.content,
          createdAt: dm.createdAt,
          edited: dm.edited,
          reactions: dm.reactions || [],
          member: { 
            id: dm.sender.id, 
            profile: { id: dm.sender.id, username: dm.sender.username, imageUrl: dm.sender.imageUrl } 
          }
        };
        useChatStore.getState().addMessage(chatMsg as any);
      } else if (dm.senderId !== user?.id) {
        useChatStore.getState().incrementUnread(dm.senderId);
        if (Notification.permission === 'granted') {
          new Notification(dm.sender.username, { body: dm.content, silent: true });
        }
      }
    });

    newSocket.on('dm-edited', (dm) => {
      useChatStore.getState().editMessage(dm.id, dm.content);
    });

    newSocket.on('dm-deleted', ({ messageId }: { messageId: string }) => {
      useChatStore.getState().deleteMessage(messageId);
    });

    newSocket.on('dm-reaction-updated', ({ messageId, reactions }: { messageId: string, reactions: any[] }) => {
      useChatStore.getState().updateReactions(messageId, reactions);
    });

    newSocket.on('user-typing', ({ userId, isTyping }: { userId: string, isTyping: boolean }) => {
      setTypingUsers(prev => ({ ...prev, [userId]: isTyping }));
    });

    return () => {
      newSocket.close();
    };
  }, [token, activeDM, user?.id]);

  // Sync friends to DMs
  useEffect(() => {
    fetchFriends();
  }, [fetchFriends]);

  useEffect(() => {
    const acceptedFriends = friends.filter(f => f.status === 'ACCEPTED');
    const dmList = acceptedFriends.map(f => {
      const otherUser = f.user1.id === user?.id ? f.user2 : f.user1;
      return {
        id: otherUser.id,
        user: { ...otherUser, status: 'online' as const }
      };
    });
    setDMs(dmList);
  }, [friends, user?.id, setDMs]);

  // Fetch servers on mount
  useEffect(() => {
    const fetchServers = async () => {
      try {
        const res = await axios.get('http://localhost:3001/api/servers', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setServers(res.data);
      } catch (e) {
        console.error("Failed to fetch servers", e);
      }
    };
    if (token) fetchServers();
  }, [token, setServers]);

  // Join channel & fetch messages
  useEffect(() => {
    if (!activeChannel || !token) return;
    
    clearUnread(activeChannel.id);
    
    axios.get(`${API_URL}/api/messages/${activeChannel.id}`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => setMessages(res.data)).catch(console.error);

    if (socket) {
      socket.emit('join-channel', activeChannel.id);
    }
  }, [activeChannel?.id, token, socket, setMessages]);

  // Fetch DM messages
  useEffect(() => {
    if (!activeDM || activeDM === 'profile' || activeDM === 'friends' || !token) return;

    clearUnread(activeDM);

    axios.get(`${API_URL}/api/dms/${activeDM}`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => {
      const chatMsgs = res.data.map((dm: any) => ({
        id: dm.id,
        content: dm.content,
        createdAt: dm.createdAt,
        edited: dm.edited,
        reactions: dm.reactions || [],
        member: { 
          id: dm.sender.id, 
          profile: { id: dm.sender.id, username: dm.sender.username, imageUrl: dm.sender.imageUrl } 
        }
      }));
      setMessages(chatMsgs);
    }).catch(console.error);
  }, [activeDM, token, setMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !activeChannel || !activeServer || !socket) return;
    
    socket.emit('send-message', {
      content: messageInput,
      channelId: activeChannel.id,
      serverId: activeServer.id
    });
    setMessageInput('');
    socket.emit('user-typing', { channelId: activeChannel.id, isTyping: false });
  };

  const handleSendDM = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dmMessageInput.trim() || !activeDM || activeDM === 'profile' || !socket) return;
    
    socket.emit('send-dm', {
      receiverId: activeDM,
      content: dmMessageInput
    });
    setDmMessageInput('');
    socket.emit('user-typing', { targetUserId: activeDM, isTyping: false });
  };

  const handleTyping = (isDM: boolean) => {
    if (!socket) return;
    const target = isDM ? activeDM : activeChannel?.id;
    if (!target) return;

    socket.emit('user-typing', { 
      [isDM ? 'targetUserId' : 'channelId']: target, 
      isTyping: true 
    });

    // Reset typing after 3 seconds
    setTimeout(() => {
      socket.emit('user-typing', { 
        [isDM ? 'targetUserId' : 'channelId']: target, 
        isTyping: false 
      });
    }, 3000);
  };

  const handleCreateServer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serverName) return;
    try {
      const res = await axios.post('http://localhost:3001/api/servers', { name: serverName }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      addServer(res.data);
      setShowServerModal(false);
      setServerName('');
    } catch (e) {
      alert('Failed to create server');
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName || !activeServer) return;
    try {
      const res = await axios.post(`${API_URL}/api/servers/${activeServer.id}/categories`, { name: categoryName }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const updatedServers = servers.map(s => s.id === activeServer.id ? { ...s, categories: [...(s.categories || []), res.data] } : s);
      setServers(updatedServers);
      setShowCategoryModal(false);
      setCategoryName('');
    } catch (e) {
      alert('Kategori oluşturulamadı');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !socket) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const res = await axios.post(`${API_URL}/api/upload`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      const fileUrl = res.data.fileUrl;
      
      if (activeChannel) {
        socket.emit('send-message', {
          channelId: activeChannel.id,
          content: file.name,
          serverId: activeServer?.id,
          fileUrl: fileUrl
        });
      } else if (activeDM && activeDM !== 'profile' && activeDM !== 'friends') {
        socket.emit('send-dm', {
          receiverId: activeDM,
          content: file.name,
          fileUrl: fileUrl
        });
      }
    } catch (err) {
      alert('Dosya yükleme hatası');
    }
    if (fileUploadRef.current) fileUploadRef.current.value = '';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files?.[0];
    if (!file || !socket) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const res = await axios.post(`${API_URL}/api/upload`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      const fileUrl = res.data.fileUrl;
      
      if (activeChannel) {
        socket.emit('send-message', {
          channelId: activeChannel.id,
          content: file.name,
          serverId: activeServer?.id,
          fileUrl: fileUrl
        });
      } else if (activeDM && activeDM !== 'profile' && activeDM !== 'friends') {
        socket.emit('send-dm', {
          receiverId: activeDM,
          content: file.name,
          fileUrl: fileUrl
        });
      }
    } catch (err) {
      alert('Dosya yükleme hatası');
    }
  };

  const handleJoinServer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode) return;
    try {
      const res = await axios.post(`http://localhost:3001/api/servers/join/${inviteCode}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!servers.find(s => s.id === res.data.id)) {
        addServer(res.data);
      }
      setShowServerModal(false);
      setInviteCode('');
    } catch (e: any) {
      alert(e.response?.data?.error || 'Failed to join server');
    }
  };

  const handleUpdateServer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeServer || !editingServerName) return;
    try {
      const res = await axios.patch(`${API_URL}/api/servers/${activeServer.id}`, { name: editingServerName }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      updateServer(activeServer.id, res.data);
      setShowServerSettings(false);
    } catch (e) {
      alert('Sunucu güncellenemedi');
    }
  };

  const handleUpdateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChannel || !editingChannelName) return;
    try {
      const res = await axios.patch(`${API_URL}/api/channels/${editingChannel.id}`, { name: editingChannelName }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      updateChannel(res.data);
      setShowChannelSettings(false);
    } catch (e) {
      alert('Kanal güncellenemedi');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleAvatarSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);
    setUploading(true);
    try {
      const res = await axios.patch('http://localhost:3001/api/users/me/avatar', formData, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
      });
      updateAvatar(res.data.imageUrl);
    } catch (error) {
      alert('Avatar upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const getAvatarUrl = (img?: string | null, name?: string) => {
    if (img) return `http://localhost:3001${img}`;
    return `https://ui-avatars.com/api/?name=${name || 'User'}&background=random`;
  };

  const handleEditProfileToggle = async () => {
    if (isEditingProfile) {
      try {
        await axios.patch('http://localhost:3001/api/users/me', {
          bio: editBio, customStatus: editStatus, themeColor: editTheme, steamUrl: editSteam, spotifyUrl: editSpotify
        }, { headers: { Authorization: `Bearer ${token}` } });
        updateProfile({ bio: editBio, customStatus: editStatus, themeColor: editTheme, steamUrl: editSteam, spotifyUrl: editSpotify });
      } catch (e) {
        console.error('Failed to update profile to DB', e);
      }
    } else {
      setEditBio(user?.bio || '');
      setEditStatus(user?.customStatus || '');
      setEditTheme(user?.themeColor || '#5865F2');
      setEditSteam((user as any)?.steamUrl || '');
      setEditSpotify((user as any)?.spotifyUrl || '');
    }
    setIsEditingProfile(!isEditingProfile);
  };

  const handleBannerSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
        if(ev.target?.result) updateProfile({ bannerUrl: ev.target.result as string });
    };
    reader.readAsDataURL(file);
    if(bannerInputRef.current) bannerInputRef.current.value='';
  };

  // Handle Call Sound Effects
  useEffect(() => {
    if (dmCallState === 'calling') {
      callWithVideo ? audio.startVideoRing() : audio.startVoiceRing();
    } else if (dmCallState === 'connected') {
      audio.playConnected();
    } else if (dmCallState === 'idle') {
      audio.stopPlaying();
    }
    return () => audio.stopPlaying();
  }, [dmCallState, callWithVideo]);

  const handleExportChannel = async (channelId: string, channelName: string) => {
    try {
      const res = await axios.get(`http://localhost:3001/api/channels/${channelId}/export`, { 
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob' 
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${channelName}_history.txt`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      alert('Dışa aktırma başarısız.');
    }
  };

  const handleExportDM = async (userId: string, username: string) => {
    try {
      const res = await axios.get(`http://localhost:3001/api/dms/${userId}/export`, { 
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob' 
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${username}_dm_history.txt`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      alert('Dışa aktarma başarısız.');
    }
  };

  const handleDeleteChannel = async (channelId: string) => {
    if (!window.confirm('Kanalı silmek istediğinize emin misiniz?')) return;
    try {
      await axios.delete(`http://localhost:3001/api/channels/${channelId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      deleteChannel(channelId);
      setShowChannelSettings(false);
    } catch (e: any) {
      alert(e.response?.data?.error || 'Kanal silinemedi');
    }
  };

  const handleDeleteServer = async (serverId: string, isOwner: boolean) => {
    const confirmMsg = isOwner 
      ? 'Sunucuyu silmek istediğinize emin misiniz? Bu işlem geri alınamaz.' 
      : 'Sunucudan ayrılmak istediğinize emin misiniz?';
      
    if (!window.confirm(confirmMsg)) return;
    try {
      await axios.delete(`http://localhost:3001/api/servers/${serverId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      deleteServer(serverId);
      setShowServerSettings(false);
    } catch (e: any) {
      alert(e.response?.data?.error || (isOwner ? 'Sunucu silinemedi' : 'Sunucudan ayrılamadınız'));
    }
  };

  // Request notification permission
  useEffect(() => {
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const handleEditMessage = useCallback((messageId: string, content: string) => {
    if (!socket) return;
    if (activeChannel) {
      socket.emit('edit-message', { messageId, content, channelId: activeChannel.id });
    } else if (activeDM && activeDM !== 'profile' && activeDM !== 'friends') {
      socket.emit('edit-dm', { messageId, content, otherUserId: activeDM });
    }
  }, [socket, activeChannel, activeDM]);

  const handleDeleteMessage = useCallback((messageId: string) => {
    if (!socket) return;
    if (activeChannel) {
      socket.emit('delete-message', { messageId, channelId: activeChannel.id });
    } else if (activeDM && activeDM !== 'profile' && activeDM !== 'friends') {
      socket.emit('delete-dm', { messageId, otherUserId: activeDM });
    }
  }, [socket, activeChannel, activeDM]);

  const handleReaction = useCallback((messageId: string, emoji: string) => {
    if (!socket) return;
    if (activeChannel) {
      socket.emit('toggle-reaction', { messageId, emoji, channelId: activeChannel.id });
    } else if (activeDM && activeDM !== 'profile' && activeDM !== 'friends') {
      socket.emit('toggle-dm-reaction', { messageId, emoji, otherUserId: activeDM });
    }
  }, [socket, activeChannel, activeDM]);
  const handleStartCall = (withVideo: boolean) => {
    if (dmCallState !== 'idle') {
      endCall();
    } else if (activeDM && activeDM !== 'profile' && activeDM !== 'friends') {
      startCall(activeDM, withVideo);
    }
  };


  const handleMouseDown = useCallback((_e: React.MouseEvent) => {
    setIsResizing(true);
    document.body.style.cursor = 'ew-resize';
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing) return;
    const newWidth = e.clientX - 72; // 72px is the width of the server sidebar
    if (newWidth > 200 && newWidth < 400) { // Min/max width for the sidebar
      setSidebarWidth(newWidth);
    }
  }, [isResizing]);

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
    document.body.style.cursor = 'default';
  }, []);

  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);



  return (
    <div 
      className="flex bg-[#111214] h-full w-full text-white overflow-hidden" 
      onContextMenu={(e) => {
        // Yalnızca input ve textaralarda varsayılan menüye izin ver
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
        e.preventDefault(); 
      }}
    >
      {/* Server Sidebar */}
      <div className="w-[72px] bg-[#1E1F22] flex flex-col items-center py-4 gap-3 z-20 shrink-0 overflow-y-auto">
        <div onClick={() => setActiveServer(null)} className={`w-12 h-12 flex items-center justify-center cursor-pointer transition-all duration-300 relative group ${!activeServer ? 'bg-[#5865F2] rounded-2xl' : 'bg-[#313338] rounded-3xl hover:rounded-2xl hover:bg-[#5865F2]'}`}>
          <img src={getAvatarUrl(user?.imageUrl, user?.username)} alt="Me" className="w-[48px] h-[48px] rounded-[inherit] object-cover" />
        </div>
        <div className="w-8 h-[2px] bg-[#2B2D31] rounded-full my-1" />
        {servers.map((s) => (
          <div key={s.id} 
            onClick={() => setActiveServer(s)} 
            onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setContextMenu({ x: e.clientX, y: e.clientY, type: 'server', data: s }); }}
            className={`relative group w-12 h-12 flex items-center justify-center font-bold text-lg cursor-pointer transition-all duration-300 shadow-sm ${activeServer?.id === s.id ? 'bg-[#5865F2] rounded-2xl text-white' : 'bg-[#313338] rounded-3xl text-gray-200 hover:rounded-2xl hover:bg-[#5865F2] hover:text-white'}`} title={s.name}>
            <div className={`absolute left-[-16px] w-2 bg-white rounded-r-lg transition-all duration-300 ${activeServer?.id === s.id ? 'h-10' : 'h-0 group-hover:h-5'}`} />
            {s.name.substring(0,2).toUpperCase()}
          </div>
        ))}
        <div onClick={() => { setActiveServer(null); setActiveDM('discover'); }} className={`w-12 h-12 flex items-center justify-center cursor-pointer transition-all duration-300 relative group mb-2 shadow-sm ${!activeServer && activeDM === 'discover' ? 'bg-[#23A559] text-white rounded-2xl' : 'bg-[#313338] text-[#23A559] rounded-3xl hover:rounded-2xl hover:bg-[#23A559] hover:text-white'}`} title="Sunucuları Keşfet">
          <Compass size={24} className="group-hover:scale-110 transition-transform" />
        </div>
        <div onClick={() => setShowServerModal(true)} className="w-12 h-12 bg-[#313338] rounded-3xl flex items-center justify-center text-[#23A559] hover:rounded-2xl hover:bg-[#23A559] hover:text-white transition-all duration-300 cursor-pointer shadow-sm group">
          <Plus size={24} className="group-hover:scale-110 transition-transform" />
        </div>
      </div>

      {/* Channel / DM Sidebar */}
      <div className="relative shrink-0" style={{ width: sidebarWidth }}>
        <div className="h-full bg-[#2B2D31] flex flex-col">
          {activeServer ? (
            <>
              <div className="h-12 flex items-center px-4 font-bold shadow-sm shadow-[#111214]/20 border-b border-[#1E1F22] hover:bg-[#35373C] cursor-pointer transition">
                <span className="truncate">{activeServer.name}</span>
              </div>
              <div className="flex-1 p-3 overflow-y-auto space-y-0.5 custom-scrollbar">
                {activeServer.categories?.map((cat) => (
                    <div key={cat.id} className="mb-4">
                        <div className="flex items-center justify-between px-2 py-1 text-[#949BA4] hover:text-[#DBDEE1] group cursor-pointer transition select-none">
                            <div className="flex items-center gap-1 font-bold text-[11px] uppercase tracking-wider">
                                <span className="w-3 h-3 flex items-center justify-center">▼</span>
                                {cat.name}
                            </div>
                            <div 
                              onClick={(e) => { e.stopPropagation(); setSelectedCategoryId(cat.id); setShowCreateChannelModal(true); }}
                              className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 hover:bg-[#3F4147] rounded" 
                              title="Kanal Ekle"
                            >
                                <Plus size={14} />
                            </div>
                        </div>
                        <div className="mt-1">
                            {activeServer.channels?.filter(ch => (ch as any).categoryId === cat.id).map(ch => (
                                <div key={ch.id} onClick={() => setActiveChannel(ch)} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setContextMenu({ x: e.clientX, y: e.clientY, type: 'channel', data: ch }); }} className={`flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-colors group ${activeChannel?.id === ch.id ? 'bg-[#404249] text-white' : 'text-[#949BA4] hover:bg-[#35373C] hover:text-[#DBDEE1]'}`}>
                                    {ch.type === 'VIDEO' ? <Video size={20} className="text-[#80848E]" /> : ch.type === 'VOICE' || ch.type === 'AUDIO' ? <Volume2 size={20} className="text-[#80848E]" /> : <Hash size={20} className="text-[#80848E]" />}
                                    <span className="truncate font-medium flex-1">{ch.name}</span>
                                    {unreadCounts[ch.id] > 0 && activeChannel?.id !== ch.id && (
                                      <span className="bg-[#DA373C] text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                                        {unreadCounts[ch.id] > 99 ? '99+' : unreadCounts[ch.id]}
                                      </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                ))}

                {/* Uncategorized Channels */}
                <div className="mt-4">
                  {!activeServer.categories?.length && (
                    <div className="flex items-center justify-between px-2 py-1 text-[#949BA4] hover:text-[#DBDEE1] group cursor-pointer mb-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider">Text Channels</div>
                      <Plus 
                        size={14} 
                        onClick={() => { setSelectedCategoryId(undefined); setShowCreateChannelModal(true); }} 
                        className="opacity-0 group-hover:opacity-100 transition ml-auto hover:text-white" 
                      />
                    </div>
                  )}
                  {activeServer.channels?.filter(ch => !(ch as any).categoryId).map((ch) => (
                    <div key={ch.id} onClick={() => setActiveChannel(ch)} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setContextMenu({ x: e.clientX, y: e.clientY, type: 'channel', data: ch }); }} className={`flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-colors group ${activeChannel?.id === ch.id ? 'bg-[#404249] text-white' : 'text-[#949BA4] hover:bg-[#35373C] hover:text-[#DBDEE1]'}`}>
                      {ch.type === 'AUDIO' ? <Volume2 size={20} className="text-[#80848E]" /> : <Hash size={20} className="text-[#80848E]" />}
                      <span className="truncate font-medium flex-1">{ch.name}</span>
                      {unreadCounts[ch.id] > 0 && activeChannel?.id !== ch.id && (
                        <span className="bg-[#DA373C] text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                          {unreadCounts[ch.id] > 99 ? '99+' : unreadCounts[ch.id]}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="h-[52px] bg-[#232428] flex items-center px-2 py-1.5 shrink-0 z-10">
                  <div onClick={() => { setActiveServer(null); setActiveDM('profile'); }} className="flex items-center gap-2 hover:bg-[#35373C] p-1 rounded-md cursor-pointer flex-1 transition overflow-hidden">
                    <img src={getAvatarUrl(user?.imageUrl, user?.username)} alt="User Avatar" className="w-8 h-8 rounded-full object-cover bg-[#111214] shrink-0" />
                    <div className="flex flex-col text-sm truncate flex-1 min-w-0">
                      <span className="font-semibold text-white leading-tight truncate">{user?.username}</span>
                      <span className="text-[11px] text-[#949BA4] leading-tight truncate">{user?.customStatus || 'Online'}</span>
                    </div>
                    <Settings2 size={16} className="shrink-0 text-[#949BA4] mr-1 opacity-0 group-hover:opacity-100 transition" />
                  </div>
              </div>
            </>
          ) : (
            <>
              <div className="h-12 flex items-center px-4 shadow-sm border-b border-[#1E1F22]">
                <input 
                  type="text" 
                  placeholder="Arkadaş ara..." 
                  title="Arkadaş Ara" 
                  value={sidebarSearch}
                  onChange={e => setSidebarSearch(e.target.value)}
                  className="w-full bg-[#1E1F22] rounded text-sm px-2 py-1.5 text-[#DBDEE1] placeholder-[#949BA4] outline-none focus:ring-1 focus:ring-[#5865F2]" 
                />
              </div>
              
              <div className="flex-1 p-2 overflow-y-auto space-y-1 mt-2">
                <div onClick={() => setActiveDM('friends')} className={`flex items-center gap-3 px-3 py-2 rounded-md cursor-pointer transition group ${!activeDM || activeDM === 'friends' ? 'bg-[#404249] text-white' : 'text-[#949BA4] hover:bg-[#35373C] hover:text-[#DBDEE1]'}`}>
                    <span className="text-xl">👋</span>
                    <span className="font-medium truncate flex-1 leading-5 mt-1">Arkadaşlar</span>
                </div>
                
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#949BA4] px-3 pt-4 pb-2 hover:text-[#DBDEE1] cursor-pointer flex justify-between items-center group">
                    DIRECT MESSAGES <Plus size={14} className="opacity-0 group-hover:opacity-100 transition" />
                </div>
                
                {dms.filter(dm => dm.user.username.toLowerCase().includes(sidebarSearch.toLowerCase())).map(dm => (
                  <div 
                    key={dm.id} 
                    onClick={() => setActiveDM(dm.id)} 
                    onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setContextMenu({ x: e.clientX, y: e.clientY, type: 'dm', data: dm }); }}
                    className={`flex items-center gap-3 px-3 py-2 rounded-md cursor-pointer transition group ${activeDM === dm.id ? 'bg-[#404249] text-white' : 'text-[#949BA4] hover:bg-[#35373C] hover:text-[#DBDEE1]'}`}
                  >
                    <div className="relative">
                      <img src={getAvatarUrl(dm.user.imageUrl, dm.user.username)} alt={dm.user.username} className="w-8 h-8 rounded-full bg-[#111214] object-cover" />
                      <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-[#2B2D31] ${activeDM === dm.id ? 'border-[#404249]' : 'group-hover:border-[#35373C]'} ${dm.user.status === 'online' ? 'bg-[#23A559]' : dm.user.status === 'idle' ? 'bg-[#F0B232]' : 'bg-[#80848E]'}`} />
                    </div>
                    <span className="font-medium truncate flex-1">{dm.user.username}</span>
                    {unreadCounts[dm.id] > 0 && activeDM !== dm.id && (
                      <span className="bg-[#DA373C] text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 shrink-0">
                        {unreadCounts[dm.id] > 99 ? '99+' : unreadCounts[dm.id]}
                      </span>
                    )}
                  </div>
                ))}
              </div>
              
               <div className="h-[52px] bg-[#232428] flex items-center px-2 py-1.5 shrink-0 z-10">
                   <div onClick={() => setActiveDM('profile')} className={`flex items-center gap-2 p-1 rounded-md cursor-pointer flex-1 transition overflow-hidden group ${activeDM === 'profile' ? 'bg-[#404249]' : 'hover:bg-[#35373C]'}`}>
                     <img src={getAvatarUrl(user?.imageUrl, user?.username)} alt="User Avatar" className="w-8 h-8 rounded-full object-cover bg-[#111214] shrink-0" />
                     <div className="flex flex-col text-sm truncate flex-1 min-w-0">
                       <span className="font-semibold text-white leading-tight truncate">{user?.username}</span>
                       <span className="text-[11px] text-[#949BA4] leading-tight truncate">{user?.customStatus || 'Online'}</span>
                     </div>
                     <Settings2 size={16} className={`shrink-0 mr-1 ${activeDM === 'profile' ? 'text-white' : 'text-[#949BA4] opacity-0 group-hover:opacity-100'}`} />
                   </div>
               </div>
             </>
           )}
         </div>
         <div 
           className="absolute top-0 right-0 w-2 h-full cursor-ew-resize group flex items-center justify-center -mr-1 z-50" 
           onMouseDown={handleMouseDown}
           title="Sidebarı Genişlet/Daralt"
         >
           <div className="w-1 h-12 bg-[#1E1F22] rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
         </div>
       </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col bg-[#313338] min-w-0 relative">
          {/* Internal Sharing Status Bar */}
          {isScreenSharing && (
             <div className="h-10 bg-[#5865F2] flex items-center justify-center gap-3 z-[60] animate-in slide-in-from-top duration-500 shadow-lg shrink-0">
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                   <span className="text-white text-xs font-bold uppercase tracking-widest shadow-sm">Şu an ekranınızı paylaşıyorsunuz</span>
                </div>
                <button onClick={endCall} className="bg-white/10 hover:bg-white/30 text-white px-3 py-1 rounded-md text-[10px] font-black uppercase transition-all backdrop-blur-md border border-white/20">Yayını Durdur</button>
             </div>
          )}

          {/* Persistent DM Call Area */}
          {dmCallState !== 'idle' && targetDMId && (
            <>
              <div style={{ display: (!activeServer && activeDM === targetDMId) || isCallExpanded ? 'flex' : 'none' }} className={`${isCallExpanded ? 'fixed inset-0 z-[100]' : 'h-[320px] sm:h-[400px] border-b border-[#1E1F22] z-40'} bg-[#111214] shrink-0 relative overflow-hidden flex-col shadow-2xl transition-all duration-500`}>
                {dmCallState === 'calling' ? (
                   <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in zoom-in duration-500 bg-black p-4 sm:p-8">
                     {(() => {
                       const targetUser = dms.find(d => d.id === targetDMId)?.user;
                       return (
                         <div className="w-full h-full max-w-4xl mx-auto flex flex-col items-center justify-center gap-8">
                            <div className="flex items-center justify-center gap-12 sm:gap-20 w-full">
                               {/* Target User Calling Card */}
                               <div className="flex flex-col items-center gap-4 animate-bounce duration-[2000ms]">
                                  <div className="w-24 h-24 sm:w-36 sm:h-36 rounded-full relative">
                                     <div className="absolute inset-x-0 inset-y-0 rounded-full bg-[#5865F2] animate-ping opacity-20" />
                                     <img src={getAvatarUrl(targetUser?.imageUrl, targetUser?.username)} className="w-full h-full rounded-full object-cover bg-[#1E1F22] relative z-10 ring-4 ring-[#5865F2]/30 shadow-2xl" alt={targetUser?.username} />
                                  </div>
                                  <div className="flex flex-col items-center">
                                     <span className="text-white font-black text-lg sm:text-2xl tracking-tight">{targetUser?.username}</span>
                                     <span className="text-[#949BA4] text-xs sm:text-sm font-bold tracking-widest uppercase mt-1 animate-pulse">Aranıyor...</span>
                                  </div>
                               </div>

                               <div className="text-4xl sm:text-6xl text-[#4E5058] font-black italic opacity-20 select-none">VS</div>

                               {/* Local User Card */}
                               <div className="flex flex-col items-center gap-4">
                                  <div className="w-24 h-24 sm:w-36 sm:h-36 rounded-full relative">
                                     <img src={getAvatarUrl(user?.imageUrl, user?.username)} className="w-full h-full rounded-full object-cover bg-[#1E1F22] ring-4 ring-white/10 shadow-2xl" alt={user?.username} />
                                  </div>
                                  <div className="flex flex-col items-center">
                                     <span className="text-white font-black text-lg sm:text-2xl tracking-tight">{user?.username}</span>
                                     <span className="text-[#949BA4] text-xs sm:text-sm font-bold tracking-widest uppercase mt-1">Siz</span>
                                  </div>
                               </div>
                            </div>
                            
                            {/* Controls Dummy */}
                            <div className="flex items-center gap-6">
                               <button onClick={endCall} title="Aramayı Kapat" className="w-16 h-16 sm:w-20 sm:h-20 bg-[#DA373C] hover:bg-[#a1282c] rounded-full flex items-center justify-center text-white transition-all hover:scale-110 shadow-[0_8px_24px_rgba(218,55,60,0.4)] group">
                                 <PhoneOff size={32} className="group-hover:rotate-12 transition-transform" />
                               </button>
                            </div>
                         </div>
                       );
                     })()}
                   </div>
                ) : (
                   <div className="flex-1 flex flex-col relative group">
                      <VoiceChannel channelId={targetDMId!} socket={socket} initialVideo={callWithVideo} onLeave={endCall} onExpand={(state) => setIsCallExpanded(state)} />
                   </div>
                )}
              </div>

              {/* In-App Call Notification Bar (shown when navigating away from the active call) */}
              {(!(!activeServer && activeDM === targetDMId) && !isCallExpanded) && (
                 <div 
                   className="h-12 bg-[#23A559] shrink-0 z-50 flex items-center px-4 shadow-md justify-between cursor-pointer border-b border-black/20" 
                   onClick={() => { setActiveServer(null); setActiveDM(targetDMId); }}
                 >
                    <div className="flex items-center gap-3">
                       <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
                       <span className="text-white font-bold drop-shadow-sm text-sm sm:text-base truncate">
                          {dms.find(d => d.id === targetDMId)?.user.username} ile devam eden bir görüşmeniz var
                       </span>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                       <button onClick={(e) => { e.stopPropagation(); setActiveServer(null); setActiveDM(targetDMId); }} className="px-3 py-1.5 sm:px-4 bg-white/20 hover:bg-white/30 rounded text-xs sm:text-sm text-white font-bold transition">Dön</button>
                       <button onClick={(e) => { e.stopPropagation(); endCall(); }} className="px-3 py-1.5 sm:px-4 bg-[#DA373C] hover:bg-[#a1282c] rounded text-xs sm:text-sm text-white font-bold transition shadow-sm">Kapat</button>
                    </div>
                 </div>
              )}
            </>
          )}

          {!activeServer ? (
            activeDM === 'discover' ? (
              <ServerDiscovery 
                token={token} 
                getAvatarUrl={getAvatarUrl} 
                onJoinServer={(server) => { 
                  setServers([...servers, server]); 
                  setActiveServer(server); 
                  setActiveDM(null); 
                }} 
              />
            ) : activeDM === 'profile' ? (
              <div className="p-8 max-w-3xl w-full mx-auto mt-8 flex-1 overflow-y-auto">
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#3F4147]">
                  <h1 className="text-2xl font-bold flex items-center gap-2"><Sparkles className="text-[#5865F2]" /> Premium Profile</h1>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setShowPremiumModal(true)} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 transition rounded-md font-medium text-sm shadow-lg hover:shadow-xl">
                      <Crown size={16} />Premium
                    </button>
                    <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 bg-[#DA373C] text-white hover:bg-[#a1282c] transition rounded-md font-medium text-sm shadow-lg hover:shadow-xl">
                      <LogOut size={16} />Log Out
                    </button>
                  </div>
                </div>
                
                <div 
                  className="rounded-2xl p-[2px] shadow-2xl relative overflow-visible"
                  style={{ 
                     backgroundImage: `linear-gradient(135deg, ${user?.themeColor || '#5865F2'} 0%, #111214 100%)` 
                  }}
                >
                  <div className="bg-[#1E1F22]/95 backdrop-blur-3xl rounded-[14px] w-full relative overflow-hidden">
                    
                    {/* Banner */}
                    <div className="h-44 w-full relative group bg-[#313338] transition-colors duration-500" style={{ backgroundColor: user?.themeColor || '#5865F2' }}>
                       {user?.bannerUrl && <img src={user.bannerUrl} alt="Banner background" className="w-full h-full object-cover opacity-90 mix-blend-overlay" />}
                       <div className="absolute inset-0 bg-gradient-to-t from-[#1E1F22] to-transparent opacity-80" />
                       <button onClick={() => bannerInputRef.current?.click()} className="absolute top-4 right-4 bg-black/50 hover:bg-black/80 text-white p-2.5 rounded-full opacity-0 group-hover:opacity-100 transition backdrop-blur-md" title="Arkaplanı Değiştir">
                         <ImageIcon size={18} />
                       </button>
                       <input type="file" title="Banner Yükle" ref={bannerInputRef} onChange={handleBannerSelect} accept="image/*" className="hidden" />
                    </div>

                    {/* Body */}
                    <div className="relative pt-16 px-8 pb-8 shadow-inner">
                      {/* Avatar Overlap */}
                      <div className="absolute -top-16 left-8 group">
                         <div className="p-1.5 bg-[#1E1F22] rounded-full relative z-10 shadow-lg">
                           <img src={getAvatarUrl(user?.imageUrl, user?.username)} alt="Avatar" className="w-[120px] h-[120px] rounded-full object-cover bg-[#2B2D31]" />
                           <button onClick={() => fileInputRef.current?.click()} disabled={uploading} className="absolute inset-1.5 bg-black/60 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition duration-200 cursor-pointer backdrop-blur-sm">
                             {uploading ? <Loader2 className="animate-spin text-white mb-1" size={24} /> : <Camera className="text-white mb-1" size={24} />}
                             <span className="text-[10px] font-bold uppercase text-white tracking-widest">Change</span>
                           </button>
                           <input type="file" title="Avatar Yükle" ref={fileInputRef} onChange={handleAvatarSelect} accept="image/*" className="hidden" />
                         </div>
                         {/* Activity Status Dot */}
                         <div className="absolute bottom-4 right-4 w-7 h-7 bg-[#23A559] rounded-full border-[5px] border-[#1E1F22] z-20" title="Çevrimiçi" />
                      </div>

                      <div className="flex justify-between items-start mb-6">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-3">
                            <h2 className="text-4xl font-extrabold text-white tracking-tight leading-none">{user?.username}</h2>
                            <div className="flex bg-black/40 backdrop-blur-md px-2.5 py-1.5 rounded-lg gap-1.5 border border-white/10 shadow-sm mt-1">
                               {(user as any)?.isFounder && <div title="Kurucu Üye" className="flex items-center"><Crown size={18} className="text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.5)] cursor-help" /></div>}
                               {(user as any)?.isEarlySupporter && <div title="Erken Destekçi" className="flex items-center"><Sparkles size={18} className="text-[#5865F2] cursor-help" /></div>}
                               {(user as any)?.isPremium && <div title="Premium" className="flex items-center"><Zap size={18} className="text-[#F47FFF] cursor-help" /></div>}
                            </div>
                          </div>
                          <p className="text-[#949BA4] text-sm font-medium mt-2">{user?.email}</p>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => setShowThemeMarketplace(true)} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white transition rounded-lg font-bold text-sm shadow-sm" title="Tema Marketplace">
                            <Palette size={16} />
                          </button>
                          <button onClick={handleEditProfileToggle} className={`flex items-center gap-2 px-5 py-2.5 transition rounded-lg font-bold text-sm border shadow-sm ${isEditingProfile ? 'bg-[#23A559] text-white border-transparent hover:bg-[#1a8044]' : 'bg-[#2B2D31] hover:bg-[#35373C] text-[#DBDEE1] border-[#3F4147]'}`}>
                            {isEditingProfile ? 'Değişiklikleri Kaydet🏆' : <><Settings2 size={16} /> Profili Düzenle</>}
                          </button>
                        </div>
                      </div>

                      {/* Custom Status */}
                      <div className="mb-8 bg-black/20 border border-white/5 rounded-xl p-4 w-max max-w-full relative overflow-hidden group">
                         <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#23A559]" />
                         {isEditingProfile ? (
                           <div className="flex items-center gap-3 pl-2">
                              <span className="text-2xl pt-1">💬</span>
                              <div className="flex flex-col">
                                 <label className="text-[10px] font-bold text-[#b5bac1] uppercase mb-1">Özel Durum Belirle</label>
                                 <input autoFocus title="Özel Durum Message" aria-label="Özel Durum Message" type="text" value={editStatus} onChange={e => setEditStatus(e.target.value)} className="bg-transparent text-[#DBDEE1] font-medium outline-none border-b border-[#5865F2] w-64 pb-1 transition-colors focus:border-white" placeholder="Şu an ne yapıyorsun?" />
                              </div>
                           </div>
                         ) : (
                           <p className="text-[#DBDEE1] font-medium text-base flex items-center gap-3 pl-2">
                             <span className="text-xl">{user?.customStatus?.split(' ')[0] || '💬'}</span> 
                             <span>{user?.customStatus?.includes(' ') ? user.customStatus.substring(user.customStatus.indexOf(' ')+1) : user?.customStatus || 'Bir durum belirle...'}</span>
                           </p>
                         )}
                      </div>

                      <div className="w-full h-px bg-[#3F4147]/60 mb-8" />

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                         <div className="col-span-1 md:col-span-2">
                            <h3 className="text-xs font-bold text-[#b5bac1] uppercase tracking-wider mb-3">Hakkımda</h3>
                            {isEditingProfile ? (
                               <textarea value={editBio} onChange={e => setEditBio(e.target.value)} className="w-full bg-[#111214] border border-[#3F4147] rounded-xl p-4 text-[#DBDEE1] outline-none focus:border-[#5865F2] focus:ring-1 focus:ring-[#5865F2] resize-none h-32 transition-colors" placeholder="Kendini tanıt..." />
                            ) : (
                               <p className="text-[#DBDEE1] text-sm whitespace-pre-wrap leading-relaxed">{user?.bio || 'Kullanıcı henüz bir şey yazmamış.'}</p>
                            )}
                         </div>
                          <div className="col-span-1 border-l border-[#3F4147]/40 pl-8">
                             {isEditingProfile ? (
                                <>
                                  <h3 className="text-xs font-bold text-[#b5bac1] uppercase tracking-wider mb-3 flex items-center gap-2"><Palette size={14} className="text-[#5865F2]" /> Tema Rengi</h3>
                                  <div className="flex items-center gap-3 bg-[#111214] p-2 rounded-lg border border-[#3F4147] mb-4">
                                    <input type="color" title="Theme Color Picker" aria-label="Theme Color Picker" value={editTheme} onChange={e => setEditTheme(e.target.value)} className="w-10 h-10 rounded cursor-pointer bg-transparent border-0 p-0" />
                                    <span className="text-[#DBDEE1] font-mono text-sm">{editTheme.toUpperCase()}</span>
                                  </div>
                                </>
                             ) : null}
                             
                             <h3 className="text-xs font-bold text-[#b5bac1] uppercase tracking-wider mb-2 flex items-center gap-2 mt-4">Bağlı Hesaplar</h3>
                             <div className="flex flex-col gap-2">
                                <div className="flex items-center justify-between bg-[#111214] border border-[#3F4147] rounded-lg px-3 py-2.5 shadow-sm">
                                   <div className="flex items-center gap-2.5">
                                      <div className="w-7 h-7 bg-[#1E1F22] rounded flex items-center justify-center text-base">🎮</div>
                                      <div className="flex flex-col">
                                         <span className="text-[#DBDEE1] font-bold text-xs">Steam</span>
                                      </div>
                                   </div>
                                   {(user as any)?.steamUrl ? (
                                      <button onClick={() => { updateProfile({ steamUrl: '' }); setEditSteam(''); }} className="text-[10px] font-bold text-[#DA373C] hover:underline">Sil</button>
                                   ) : (
                                      <button onClick={() => { const id = window.prompt("Steam ID girin:"); if(id) { updateProfile({ steamUrl: id }); setEditSteam(id); } }} className="text-[11px] font-bold text-white bg-[#5865F2] px-2 py-1 rounded">Bağlan</button>
                                   )}
                                </div>
                             </div>
                          </div>
                       </div>
                     </div>
                   </div>
                 </div>
               </div>
            ) : (!activeDM || activeDM === 'friends') ? (
               <FriendsTab onStartDM={(userId) => setActiveDM(userId)} />
            ) : (
               <div className="flex-1 flex flex-col min-w-0 bg-[#313338]">
                  {/* DM Header */}
                  <div className="h-12 border-b border-[#1E1F22] flex items-center px-4 shadow-sm text-white font-medium bg-[#313338] shrink-0 gap-3">
                    <div className="text-[#80848E] font-medium text-xl opacity-60">@</div>
                    <span onClick={() => setViewingProfileId(dms.find(d => d.id === activeDM)?.user.id || null)} className="text-lg font-bold cursor-pointer hover:underline">{dms.find(d => d.id === activeDM)?.user.username}</span>
                    <div className={`w-2.5 h-2.5 rounded-full shadow-sm ml-2 ${dms.find(d => d.id === activeDM)?.user.status === 'online' ? 'bg-[#23A559]' : 'bg-[#F0B232]'}`} />
                    
                    <div className="ml-auto flex items-center gap-5 text-[#B5BAC1]">
                       <Phone size={20} className="cursor-pointer hover:text-[#DBDEE1]" onClick={() => handleStartCall(false)} />
                       <Video size={20} className="cursor-pointer hover:text-[#DBDEE1]" onClick={() => handleStartCall(true)} />
                    </div>
                  </div>
                  
                  <div onDragOver={handleDragOver} className="flex-1 p-4 overflow-y-auto flex flex-col text-[#DBDEE1] relative">
                    {isDragging && (
                      <div onDragLeave={handleDragLeave} onDrop={handleDrop} className="absolute inset-0 bg-[#313338]/90 border-4 border-dashed border-[#5865F2] flex flex-col items-center justify-center z-50 m-2 rounded-xl backdrop-blur-sm shadow-2xl">
                        <div className="bg-[#5865F2] text-white p-6 rounded-3xl shadow-2xl animate-bounce mb-6">
                          <Plus size={48} />
                        </div>
                        <h3 className="text-3xl font-black text-white tracking-tight">DOSYAYI BURAYA BIRAK</h3>
                        <p className="text-[#DBDEE1] font-bold mt-2 opacity-80 uppercase tracking-widest text-xs">Anında yüklemek için mesaj alanına bırak</p>
                      </div>
                    )}
                    
                    <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                      {dmMessages[activeDM]?.map((msg: any) => (
                        <div key={msg.id} className="group hover:bg-[#2E3035] -mx-4 px-4 py-1 flex gap-4">
                           <img src={msg.profile?.imageUrl || "https://cdn.discordapp.com/embed/avatars/0.png"} className="w-10 h-10 rounded-full mt-1 cursor-pointer" alt="" />
                           <div className="flex flex-col">
                              <div className="flex items-center gap-2">
                                 <span className="font-bold text-white hover:underline cursor-pointer">{msg.profile?.username}</span>
                                 <span className="text-xs text-[#949BA4]">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                              <p className="text-[#DBDEE1] leading-relaxed">{msg.content}</p>
                           </div>
                        </div>
                      ))}
                      <div ref={chatEndRef} />
                    </div>

                    <div className="mt-4 px-2">
                      <div className="relative">
                        <input 
                          value={dmInput}
                          onChange={(e) => setDmInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSendDM()}
                          placeholder={`@${dms.find(d => d.id === activeDM)?.user.username} kişisine mesaj gönder`}
                          className="w-full bg-[#383A40] text-white p-3 rounded-xl border-0 focus:ring-0 focus:outline-none placeholder:text-[#949BA4] font-medium"
                        />
                      </div>
                    </div>
                  </div>
               </div>
            )}
            
            {activeServer && <MembersSidebar members={activeServer.members || []} onMemberClick={setViewingProfileId} />}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#B5BAC1]">
             <div className="p-1.5 bg-[#5865F2] text-white rounded-2xl shadow-xl mb-6">
               <Hash size={48} />
             </div>
             <h1 className="text-3xl font-black text-white mb-2 uppercase tracking-tighter italic">Kanal Seçilmedi</h1>
             <p className="max-w-[340px] font-medium leading-relaxed opacity-60">Sohbet etmeye başlamak için soldaki menu'den bir sunucu ve kanal seçin.</p>
          </div>
        )}

        {viewingProfileId && (
          <UserProfileModal userId={viewingProfileId} onClose={() => setViewingProfileId(null)} />
        )}
    </div>
  );
}
