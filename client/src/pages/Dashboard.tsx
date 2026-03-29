import React, { useRef, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';
import { useServerStore } from '../store/useServerStore';
import { useChatStore, initializeSocket } from '../store/useChatStore';
import { useFriendStore } from '../store/useFriendStore';
import { useCallStore } from '../store/useCallStore';
import { Camera, LogOut, Plus, Hash, Volume2, Sparkles, Crown, Image as ImageIcon, Settings2, Palette, Zap, Compass, X, MessageSquare, Send, Smile, Paperclip } from 'lucide-react';
import FriendsTab from '../components/FriendsTab';
import UserProfileModal from '../components/UserProfileModal';
import MembersSidebar from '../components/MembersSidebar';
import { PhoneOff } from 'lucide-react';
import EmojiPicker, { Theme as EmojiTheme } from 'emoji-picker-react';
import VoiceChannel from '../components/VoiceChannel';

const API_URL = 'http://localhost:3001';

export default function Dashboard() {
  const { user, token, logout, updateProfile } = useAuthStore();
  const { servers, activeServer, activeChannel, setActiveServer, setActiveChannel, setServers, addServer, addChannel, removeServer, removeChannel, updateServer, updateChannel } = useServerStore();
  const { messages, sendMessage, fetchMessages, activeDM, setActiveDM, dms, addDM, removeDM, fetchDMs, sendDM, dmMessages, fetchDMMessages, typingUsers, setTyping, getSocket } = useChatStore();
  const { status: callStatus, withVideo: callWithVideo, targetDMId: callTargetDMId, endCall: handleEndCall } = useCallStore();
  
  const [showServerModal, setShowServerModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showCreateChannelModal, setShowCreateChannelModal] = useState(false);
  const [serverName, setServerName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelType, setNewChannelType] = useState<'TEXT' | 'VOICE' | 'VIDEO'>('TEXT');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  
  const [messageInput, setMessageInput] = useState('');
  const [dmInput, setDmInput] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editBio, setEditBio] = useState(user?.bio || '');
  const [editTheme, setEditTheme] = useState(user?.themeColor || '#5865F2');
  const [editSteam, setEditSteam] = useState((user as any)?.steamUrl || '');
  const [editSpotify, setEditSpotify] = useState((user as any)?.spotifyUrl || '');
  const [viewingProfileId, setViewingProfileId] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (token) {
      initializeSocket(token);
      axios.get(`${API_URL}/api/servers`, { headers: { Authorization: `Bearer ${token}` } }).then(res => setServers(res.data)).catch(console.error);
      fetchDMs();
    }
  }, [token, setServers, fetchDMs]);

  useEffect(() => {
    if (activeChannel?.id && activeChannel.type === 'TEXT') fetchMessages(activeChannel.id);
  }, [activeChannel, fetchMessages]);

  useEffect(() => {
    if (activeDM && activeDM !== 'friends') fetchDMMessages(activeDM);
  }, [activeDM, fetchDMMessages]);

  useEffect(() => { if (chatEndRef.current) chatEndRef.current.scrollIntoView({ behavior: 'smooth' }); }, [messages, dmMessages, activeChannel, activeDM]);

  const handleSendMessage = () => {
    if (messageInput.trim() && activeChannel) {
      sendMessage(activeChannel.id, messageInput);
      setMessageInput('');
      setShowEmojiPicker(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || (!activeChannel && !activeDM)) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await axios.post(`${API_URL}/api/upload`, formData, { headers: { Authorization: `Bearer ${token}` } });
      if (activeChannel) sendMessage(activeChannel.id, res.data.url);
      else sendDM(activeDM, res.data.url);
    } catch (err) { console.error(err); }
  };

  const handleCreateServer = async () => {
    if (!serverName.trim()) return;
    try {
       const res = await axios.post(`${API_URL}/api/servers`, { name: serverName }, { headers: { Authorization: `Bearer ${token}` } });
       addServer(res.data);
       setShowServerModal(false);
       setServerName('');
    } catch (err) { console.error(err); }
  };

  const handleCreateCategory = async () => {
    if (!categoryName.trim() || !activeServer) return;
    try {
       const res = await axios.post(`${API_URL}/api/servers/${activeServer.id}/categories`, { name: categoryName }, { headers: { Authorization: `Bearer ${token}` } });
       updateServer(activeServer.id, { ...activeServer, categories: [...(activeServer.categories || []), res.data] });
       setShowCategoryModal(false);
       setCategoryName('');
    } catch (err) { console.error(err); }
  };

  const handleCreateChannel = async () => {
    if (!newChannelName.trim() || !activeServer || !selectedCategoryId) return;
    try {
       const res = await axios.post(`${API_URL}/api/servers/${activeServer.id}/categories/${selectedCategoryId}/channels`, { name: newChannelName, type: newChannelType }, { headers: { Authorization: `Bearer ${token}` } });
       const updatedCategories = activeServer.categories?.map((cat: any) => cat.id === selectedCategoryId ? { ...cat, channels: [...(cat.channels || []), res.data] } : cat);
       updateServer(activeServer.id, { ...activeServer, categories: updatedCategories });
       setShowCreateChannelModal(false);
       setNewChannelName('');
    } catch (err) { console.error(err); }
  };

  const ImageModal = ({ src, onClose }: { src: string, onClose: () => void }) => (
     <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[5000] p-10 backdrop-blur-md" onClick={onClose}>
        <img src={src} className="max-w-full max-h-full rounded-2xl shadow-2xl animate-in zoom-in-75 duration-300" alt="" />
        <button className="absolute top-10 right-10 text-white/50 hover:text-white transition cursor-pointer bg-white/10 p-4 rounded-full backdrop-blur-xl border border-white/10 shadow-xl"><X size={32} /></button>
     </div>
  );

  return (
    <div className="flex h-full w-full bg-[#1E1F22] text-[#DBDEE1] overflow-hidden select-none font-sans">
      {/* 1. Sunucu Listesi */}
      <div className="w-[72px] bg-[#1E1F22] flex flex-col items-center py-3 gap-2 shrink-0 border-r border-[#1E1F22]/20 no-scrollbar overflow-y-auto">
        <div 
           className={`w-12 h-12 rounded-[24px] hover:rounded-[16px] transition-all bg-[#313338] flex items-center justify-center cursor-pointer group mb-1 ${!activeServer ? 'bg-[#5865F2] rounded-[16px]' : 'hover:bg-[#5865F2]'}`}
           onClick={() => { setActiveServer(null); setActiveChannel(null); setActiveDM('friends'); setIsEditingProfile(false); }}
           title="Bireysel Mesajlar"
        >
           <Zap size={28} className={`transition group-hover:text-white ${!activeServer ? 'text-white' : 'text-[#DBDEE1]'}`} />
        </div>
        <div className="w-8 h-[2px] bg-[#313338] rounded-full mb-2" />
        
        {servers.map((s: any) => (
           <div 
              key={s.id} 
              className={`relative flex items-center justify-center mb-2 group cursor-pointer`}
              onClick={() => { setActiveServer(s); setActiveDM(null); setActiveChannel(s.channels?.[0] || s.categories?.[0]?.channels?.[0] || null); setIsEditingProfile(false); }}
           >
              <div className={`absolute left-0 w-1 bg-white rounded-r-full transition-all duration-300 ${activeServer?.id === s.id ? 'h-10' : 'h-0 group-hover:h-5'}`} />
              <div className={`w-12 h-12 rounded-[24px] group-hover:rounded-[16px] transition-all flex items-center justify-center text-lg font-bold overflow-hidden ${activeServer?.id === s.id ? 'bg-[#5865F2] rounded-[16px]' : 'bg-[#313338]'}`}>
                 {s.imageUrl ? <img src={s.imageUrl} className="w-full h-full object-cover" alt="" /> : s.name.substring(0, 1).toUpperCase()}
              </div>
           </div>
        ))}
        
        <button onClick={() => setShowServerModal(true)} title="Sunucu Ekle" className="w-12 h-12 rounded-[24px] hover:rounded-[16px] transition-all bg-[#313338] flex items-center justify-center cursor-pointer text-[#23A559] hover:bg-[#23A559] hover:text-white group"><Plus size={24} /></button>
      </div>

      {/* 2. Kanal Listesi / Sideboard */}
      <div className="w-60 bg-[#2B2D31] flex flex-col shrink-0 overflow-hidden">
        {!activeServer ? (
          <>
            <div className="h-12 border-b border-[#1E1F22] flex items-center px-4 shadow-sm bg-[#2B2D31] shrink-0">
               <div className="bg-[#1E1F22] h-7 w-full rounded flex items-center px-2 text-xs text-[#949BA4] font-medium cursor-pointer">Arkadaşlarında ara...</div>
            </div>
            <div className="flex-1 overflow-y-auto pt-4 px-2 no-scrollbar">
               <div onClick={() => setActiveDM('friends')} className={`flex items-center gap-3 px-2 py-2 rounded-md cursor-pointer mb-1 transition ${activeDM === 'friends' ? 'bg-[#3F4147] text-white' : 'text-[#949BA4] hover:bg-[#35373C] hover:text-[#DBDEE1]'}`}>
                   <Hash size={24} className="text-[#80848E]" />
                   <span className="font-bold text-sm tracking-tight italic uppercase">Arkadaşlar</span>
               </div>
               <div className="mt-5 flex items-center justify-between px-2 mb-2 group"><span className="text-[11px] font-bold text-[#949BA4] uppercase tracking-widest italic tracking-tighter">Bireysel Mesajlar</span></div>
               <div className="space-y-[2px]">
                 {dms.map((dm: any) => (
                    <div key={dm.id} onClick={() => setActiveDM(dm.id)} className={`flex items-center gap-3 px-2 py-1.5 rounded-lg cursor-pointer transition group ${activeDM === dm.id ? 'bg-[#3F4147] text-white' : 'text-[#949BA4] hover:bg-[#35373C] hover:text-[#DBDEE1]'}`}>
                       <img src={dm.user.imageUrl || "https://cdn.discordapp.com/embed/avatars/1.png"} className="w-8 h-8 rounded-full" alt="" />
                       <div className="flex-1 min-w-0"><div className="font-bold text-sm truncate uppercase tracking-tighter italic">{dm.user.username}</div></div>
                    </div>
                 ))}
               </div>
            </div>
          </>
        ) : (
          <>
            <div className="h-12 border-b border-[#1E1F22] flex items-center px-4 shadow-sm bg-[#2B2D31] shrink-0 font-bold text-white uppercase italic tracking-tighter flex justify-between items-center group cursor-pointer" onClick={() => setShowCategoryModal(true)}>
               <span className="truncate">{activeServer.name}</span>
               <Plus size={18} className="text-white/40 group-hover:text-white transition" />
            </div>
            <div className="flex-1 overflow-y-auto pt-4 no-scrollbar">
               {activeServer.categories?.map((cat: any) => (
                  <div key={cat.id} className="mb-4">
                     <div className="flex items-center justify-between px-4 text-[#949BA4] mb-1 group cursor-pointer" onClick={() => { setSelectedCategoryId(cat.id); setShowCreateChannelModal(true); }}>
                        <span className="text-[10px] font-bold uppercase tracking-widest leading-loose">{cat.name}</span>
                        <Plus size={14} className="opacity-0 group-hover:opacity-100 transition hover:text-white" />
                     </div>
                     <div className="space-y-[2px] px-2">
                        {cat.channels?.map((c: any) => (
                           <div key={c.id} onClick={() => setActiveChannel(c)} className={`flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition ${activeChannel?.id === c.id ? 'bg-[#3F4147] text-white' : 'text-[#949BA4] hover:bg-[#35373C]'}`}>
                              {c.type === 'TEXT' ? <Hash size={20} className="text-[#80848E]" /> : c.type === 'VOICE' ? <Volume2 size={20} className="text-[#80848E]" /> : <Camera size={20} className="text-[#80848E]" />}
                              <span className="font-bold text-sm tracking-tight">{c.name}</span>
                           </div>
                        ))}
                     </div>
                  </div>
               ))}
            </div>
          </>
        )}
        {/* User Panel */}
        <div className="h-14 bg-[#232428] flex items-center px-2 gap-2 border-t border-[#1E1F22]/30 shrink-0 relative overflow-hidden">
           <div className={`absolute inset-0 opacity-10`} style={{ backgroundColor: user?.themeColor || '#5865F2' }} />
           <img src={user?.imageUrl || "https://cdn.discordapp.com/embed/avatars/0.png"} className="w-8 h-8 rounded-full shadow-lg relative cursor-pointer" onClick={() => setIsEditingProfile(true)} alt="" />
           <div className="min-w-0 flex-1 relative"><div className="font-black text-xs text-white truncate italic uppercase tracking-tighter">{user?.username}</div></div>
           <div className="flex items-center gap-1.5 relative shrink-0">
              <div className="p-1.5 hover:bg-[#3F4147] rounded cursor-pointer transition text-[#B5BAC1]" onClick={() => setIsEditingProfile(true)}><Settings2 size={16} /></div>
              <div className="p-1.5 hover:bg-[#DA373C]/20 rounded cursor-pointer transition text-[#DA373C]" onClick={logout}><LogOut size={16} /></div>
           </div>
        </div>
      </div>

      {/* 3. Ana İçerik Alanı */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#313338] relative overflow-hidden">
        {isEditingProfile ? (
            <div className="flex-1 flex flex-col bg-[#111214] animate-in slide-in-from-right duration-300 z-50 overflow-y-auto no-scrollbar shadow-2xl">
               <div className="h-12 border-b border-[#1E1F22] flex items-center px-6 gap-3 shrink-0 bg-[#1e1f22]">
                  <div className="p-1 bg-[#5865F2] text-white rounded-lg shadow-xl cursor-pointer hover:bg-[#4752C4]" onClick={() => setIsEditingProfile(false)}><Hash size={16} /></div>
                  <h2 className="text-sm font-black text-white italic tracking-tighter uppercase">Kullanıcı Ayarları</h2>
               </div>
               <div className="flex-1 w-full max-w-[800px] mx-auto p-12">
                  <div className="flex flex-col gap-10">
                     <div className="flex items-start gap-10">
                        <img src={user?.imageUrl || "https://cdn.discordapp.com/embed/avatars/0.png"} className="w-32 h-32 rounded-3xl shadow-2xl border-4 border-[#5865F2]/20" alt="" />
                        <div className="flex-1 space-y-6">
                           <div className="flex items-center gap-2 mb-2"><h1 className="text-3xl font-black text-white italic tracking-tighter uppercase tracking-wider">{user?.username}</h1><span className="bg-[#5865F2] text-white text-[10px] px-2 py-0.5 rounded-full font-bold shadow-lg shadow-[#5865F2]/20 tracking-widest">VERIFIED USER</span></div>
                           <div className="bg-[#1e1f22] p-6 rounded-2xl border border-[#3F4147]/40 shadow-xl">
                              <h3 className="text-xs font-bold text-[#b5bac1] uppercase tracking-wider mb-3 flex items-center gap-2">Hakkımda</h3>
                              <textarea value={editBio} onChange={e => setEditBio(e.target.value)} className="w-full bg-[#111214] border border-[#3F4147] text-[#DBDEE1] p-3 rounded-xl outline-none focus:ring-2 focus:ring-[#5865F2] transition text-sm leading-relaxed" placeholder="Bir şeyler anlat..." rows={4} />
                           </div>
                        </div>
                     </div>
                     <div className="grid grid-cols-2 gap-10">
                        <div className="bg-[#1e1f22] p-8 rounded-2xl border border-[#3F4147]/40 shadow-xl relative overflow-hidden group">
                          <h3 className="text-xs font-black text-[#b5bac1] uppercase tracking-widest mb-6">Profil Tasarımı</h3>
                          <div className="flex items-center gap-4">
                             <div className="flex-1 bg-[#111214] p-4 rounded-2xl border border-[#3F4147]/20 flex items-center gap-4 shadow-inner">
                                <div className="w-10 h-10 rounded-xl shadow-2xl cursor-pointer hover:scale-105 transition" style={{ backgroundColor: editTheme }} onClick={() => setEditTheme('#' + Math.floor(Math.random()*16777215).toString(16))} />
                                <div className="flex flex-col"><div className="text-xs font-black text-white italic tracking-tighter uppercase tracking-widest">Uygulama Teması</div><div className="text-[9px] text-[#949BA4] font-bold uppercase tracking-widest opacity-60 italic tracking-tighter">ÖZEL RENK PALETİ</div></div>
                             </div>
                             <button onClick={() => { updateProfile({ bio: editBio, themeColor: editTheme, steamUrl: editSteam, spotifyUrl: editSpotify } as any); setIsEditingProfile(false); }} className="bg-[#23A559] hover:bg-[#1A7A41] text-white px-6 py-3.5 rounded-2xl font-black italic tracking-tighter uppercase tracking-widest transition shadow-2xl shadow-[#23A559]/20 shrink-0 text-sm">KAYDET</button>
                          </div>
                        </div>
                        <div className="bg-[#1e1f22] p-8 rounded-2xl border border-[#3F4147]/40 shadow-xl col-span-2 relative overflow-hidden group">
                           <h3 className="text-xs font-black text-[#b5bac1] uppercase tracking-widest mb-6 flex items-center gap-2"><Sparkles size={14} className="text-[#5865F2]" /> Entegre Hesaplar</h3>
                           <div className="grid grid-cols-2 gap-8">
                              <div className="space-y-2"><label className="text-[10px] font-black text-[#949BA4] uppercase tracking-widest italic tracking-tighter ml-1 opacity-60">STEAM PROFİL ADRESİ</label><div className="relative"><div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#5865F2]/50"><Zap size={18} /></div><input value={editSteam} onChange={e => setEditSteam(e.target.value)} placeholder="steamcommunity.com/id/profil" className="w-full bg-[#111214] border border-[#3F4147] text-[#DBDEE1] p-4 pl-12 rounded-2xl outline-none focus:ring-2 focus:ring-[#5865F2] transition text-sm font-bold shadow-inner" /></div></div>
                              <div className="space-y-2"><label className="text-[10px] font-black text-[#949BA4] uppercase tracking-widest italic tracking-tighter ml-1 opacity-60">SPOTIFY ÇALMA LİSTESİ</label><div className="relative"><div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#1DB954]"><Volume2 size={18} /></div><input value={editSpotify} onChange={e => setEditSpotify(e.target.value)} placeholder="open.spotify.com/playlist/..." className="w-full bg-[#111214] border border-[#3F4147] text-[#DBDEE1] p-4 pl-12 rounded-2xl outline-none focus:ring-2 focus:ring-[#1DB954] transition text-sm font-bold shadow-inner" /></div></div>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
        ) : activeServer ? (
            <div className="flex-1 flex flex-col min-w-0 bg-[#313338]">
               {/* Server Header */}
               <div className="h-12 border-b border-[#1E1F22] flex items-center px-4 shadow-sm text-white font-medium bg-[#313338] shrink-0 gap-3">
                  {activeChannel?.type === 'TEXT' ? <Hash size={24} className="text-[#80848E]" /> : activeChannel?.type === 'VOICE' ? <Volume2 size={24} className="text-[#80848E]" /> : <Camera size={24} className="text-[#80848E]" />}
                  <span className="text-sm font-black uppercase italic tracking-tighter tracking-wider">{activeChannel?.name || 'GENEL SOHBET'}</span>
               </div>
               
               {activeChannel?.type === 'TEXT' ? (
                  <>
                     <div className="flex-1 overflow-y-auto p-4 no-scrollbar space-y-4 relative">
                        {showEmojiPicker && (
                           <div className="absolute bottom-2 right-4 z-[1001] animate-in slide-in-from-bottom-5 duration-200">
                              <EmojiPicker 
                                 theme={EmojiTheme.DARK} 
                                 onEmojiClick={(emoji) => setMessageInput(prev => prev + emoji.emoji)}
                                 width={350}
                                 height={400}
                              />
                           </div>
                        )}
                        {messages.length === 0 ? (
                           <div className="h-full flex flex-col items-center justify-center opacity-20"><MessageSquare size={100} /><p className="mt-4 font-black italic tracking-tighter uppercase whitespace-pre text-center">Henüz mesaj yok...\nBir şeyler yazarak sohbete başla!</p></div>
                        ) : (
                           messages.map((msg: any) => (
                              <div key={msg.id} className="group flex items-start gap-4 hover:bg-[#2e3035] -mx-4 px-4 py-1 transition-all">
                                 <img src={msg.member?.profile?.imageUrl || "https://cdn.discordapp.com/embed/avatars/2.png"} className="w-10 h-10 rounded-full mt-1 shrink-0 shadow-lg" alt="" />
                                 <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-0.5"><span className="font-black text-white text-sm hover:underline cursor-pointer italic uppercase tracking-tighter">{msg.member?.profile?.username}</span><span className="text-[10px] text-[#949BA4] font-bold opacity-60">Bugün 14:32</span></div>
                                    {msg.content.startsWith('http') && (msg.content.includes('.png') || msg.content.includes('.jpg') || msg.content.includes('.webp')) ? (
                                       <img src={msg.content} className="max-w-[400px] rounded-lg mt-2 shadow-2xl cursor-pointer hover:scale-[1.01] transition" onClick={() => setActiveImage(msg.content)} alt="" />
                                    ) : (
                                       <p className="text-[#DBDEE1] text-sm leading-relaxed break-words font-medium">{msg.content}</p>
                                    )}
                                 </div>
                              </div>
                           ))
                        )}
                        <div ref={chatEndRef} />
                     </div>

                     {/* Message Input with File Upload & Emoji */}
                     <div className="px-4 pb-6">
                        <div className="bg-[#383A40] rounded-xl px-4 py-3 flex items-center gap-4 shadow-inner relative">
                           <div 
                              className="w-6 h-6 bg-[#B5BAC1] rounded-full flex items-center justify-center text-[#383A40] cursor-pointer hover:bg-white transition"
                              onClick={() => fileInputRef.current?.click()}
                           >
                              <Plus size={16} />
                           </div>
                           <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
                           <input value={messageInput} onChange={e => setMessageInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendMessage()} className="bg-transparent flex-1 text-[#DBDEE1] text-sm outline-none placeholder-[#949BA4] font-medium" placeholder={`#${activeChannel?.name || 'kanal'} kanalına mesaj gönder`} />
                           <div className="flex items-center gap-3 text-[#B5BAC1]">
                              <Smile size={24} className={`cursor-pointer transition ${showEmojiPicker ? 'text-[#F0B232]' : 'hover:text-white'}`} onClick={() => setShowEmojiPicker(!showEmojiPicker)} />
                              <Send size={24} className={`cursor-pointer transition ${messageInput.trim() ? 'text-[#5865F2] hover:text-[#4752C4]' : 'opacity-20 translate-x-1'}`} onClick={handleSendMessage} />
                           </div>
                        </div>
                     </div>
                  </>
               ) : (
                  <VoiceChannel 
                    channelId={activeChannel.id} 
                    channelType={activeChannel.type}
                    socket={getSocket()} 
                    initialVideo={activeChannel.type === 'VIDEO'} 
                  />
               )}
            </div>
        ) : (!activeDM || activeDM === 'friends') ? (
            <FriendsTab onStartDM={(userId) => {
                const existingDM = dms.find(d => d.user.id === userId);
                if (existingDM) {
                    setActiveDM(existingDM.id);
                } else {
                    setActiveDM(userId);
                }
                setActiveServer(null);
            }} />
        ) : (
            <div className="flex-1 flex flex-col min-w-0 bg-[#313338]">
               <div className="h-12 border-b border-[#1E1F22] flex items-center justify-between px-4 shadow-sm text-white font-medium bg-[#313338] shrink-0 gap-3">
                  <div className="flex items-center gap-3">
                     <div className="text-[#80848E] font-medium text-xl opacity-60 italic tracking-tighter">@</div>
                     <span className="text-sm font-black italic uppercase tracking-tighter">
                        {dms.find(d => d.id === activeDM)?.user.username || 
                         (useFriendStore.getState().friends.find(f => f.user1.id === activeDM || f.user2.id === activeDM)?.user1.id === activeDM ? 
                          useFriendStore.getState().friends.find(f => f.user1.id === activeDM || f.user2.id === activeDM)?.user1.username : 
                          useFriendStore.getState().friends.find(f => f.user1.id === activeDM || f.user2.id === activeDM)?.user2.username) || 
                         'Sohbet'}
                     </span>
                  </div>
                  {/* DM Call Actions */}
                  <div className="flex items-center gap-4 text-[#B5BAC1]">
                     <div className="p-2 cursor-pointer hover:bg-[#3F4147] rounded-md transition hover:text-white" onClick={() => useCallStore.getState().startCall(activeDM, false)} title="Sesli Arama Seçenekleri (Yakında)"><PhoneOff size={20} className="rotate-180" /></div>
                     <div className="p-2 cursor-pointer hover:bg-[#3F4147] rounded-md transition hover:text-white" onClick={() => useCallStore.getState().startCall(activeDM, true)} title="Görüntülü Arama"><Camera size={20} /></div>
                  </div>
               </div>
               {/* DM Messages Area */}
               <div className="flex-1 overflow-y-auto p-4 no-scrollbar space-y-4 relative">
                  {showEmojiPicker && (
                     <div className="absolute bottom-2 right-4 z-[1001] animate-in slide-in-from-bottom-5 duration-200">
                        <EmojiPicker 
                           theme={EmojiTheme.DARK} 
                           onEmojiClick={(emoji) => setDmInput(prev => prev + emoji.emoji)}
                           width={350}
                           height={400}
                        />
                     </div>
                  )}
                  {(dmMessages[activeDM || ''] || []).length === 0 ? (
                     <div className="h-full flex flex-col items-center justify-center opacity-20"><MessageSquare size={100} /><p className="mt-4 font-black italic tracking-tighter uppercase whitespace-pre text-center">Henüz mesaj yok...\nBir şeyler yazarak sohbete başla!</p></div>
                  ) : (
                     (dmMessages[activeDM || ''] || []).map((msg: any) => (
                        <div key={msg.id} className="group flex items-start gap-4 hover:bg-[#2e3035] -mx-4 px-4 py-1 transition-all">
                           <img src={msg.sender?.imageUrl || "https://cdn.discordapp.com/embed/avatars/2.png"} className="w-10 h-10 rounded-full mt-1 shrink-0 shadow-lg" alt="" />
                           <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-0.5"><span className="font-black text-white text-sm hover:underline cursor-pointer italic uppercase tracking-tighter">{msg.sender?.username}</span><span className="text-[10px] text-[#949BA4] font-bold opacity-60">Bugün 14:32</span></div>
                              {msg.content.startsWith('http') && (msg.content.includes('.png') || msg.content.includes('.jpg') || msg.content.includes('.webp')) ? (
                                 <img src={msg.content} className="max-w-[400px] rounded-lg mt-2 shadow-2xl cursor-pointer hover:scale-[1.01] transition" onClick={() => setActiveImage(msg.content)} alt="" />
                              ) : (
                                 <p className="text-[#DBDEE1] text-sm leading-relaxed break-words font-medium">{msg.content}</p>
                              )}
                           </div>
                        </div>
                     ))
                  )}
                  <div ref={chatEndRef} />
               </div>

               {/* DM Input with File Upload & Emoji */}
               <div className="px-4 pb-6">
                  <div className="bg-[#383A40] rounded-xl px-4 py-3 flex items-center gap-4 shadow-inner relative">
                     <div 
                        className="w-6 h-6 bg-[#B5BAC1] rounded-full flex items-center justify-center text-[#383A40] cursor-pointer hover:bg-white transition"
                        onClick={() => fileInputRef.current?.click()}
                     >
                        <Plus size={16} />
                     </div>
                     {/* For DM uploads we'd use a similar file upload, but sending to sendDM */}
                     <input value={dmInput} onChange={e => setDmInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && dmInput.trim()) { sendDM(activeDM, dmInput); setDmInput(''); setShowEmojiPicker(false); } }} className="bg-transparent flex-1 text-[#DBDEE1] text-sm outline-none placeholder-[#949BA4] font-medium" placeholder={`Mesaj gönder`} />
                     <div className="flex items-center gap-3 text-[#B5BAC1]">
                        <Smile size={24} className={`cursor-pointer transition ${showEmojiPicker ? 'text-[#F0B232]' : 'hover:text-white'}`} onClick={() => setShowEmojiPicker(!showEmojiPicker)} />
                        <Send size={24} className={`cursor-pointer transition ${dmInput.trim() ? 'text-[#5865F2] hover:text-[#4752C4]' : 'opacity-20 translate-x-1'}`} onClick={() => { if(dmInput.trim()) { sendDM(activeDM, dmInput); setDmInput(''); setShowEmojiPicker(false); } }} />
                     </div>
                  </div>
               </div>
            </div>
        )}
      </div>
      {activeServer && <MembersSidebar members={activeServer.members || []} onMemberClick={setViewingProfileId} />}

      {/* MODALLAR (Kategori ve Kanal Oluşturma) */}
      {callStatus !== 'idle' && callTargetDMId && (
         <div className="fixed inset-0 z-[100] bg-[#111214] flex flex-col items-center justify-center animate-in fade-in zoom-in-95 duration-300">
            <div className="absolute top-8 left-8 text-white font-black italic tracking-tighter text-2xl drop-shadow-lg">
               VoiceUp <span className="text-[#5865F2]">ARAMA</span>
            </div>
            
            {callStatus === 'calling' ? (
               <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-[#0e0f11]">
                 {/* Premium Background Orbs & Ambient Lights */}
                 <div className="absolute top-[10%] left-[20%] w-[35vh] h-[35vh] bg-[#5865F2] rounded-full blur-[130px] opacity-20 animate-pulse delay-700 pointer-events-none" />
                 <div className="absolute bottom-[10%] right-[20%] w-[45vh] h-[45vh] bg-[#23A559] rounded-full blur-[150px] opacity-10 animate-pulse delay-300 pointer-events-none" />
                 
                 <audio autoPlay loop src="/arama_sesi.mp3" ref={(el) => { if (el) el.volume = 1.0 }} />
                 
                 {/* Central Glassmorphism Card */}
                 <div className="relative z-10 flex flex-col items-center bg-[#1E1F22]/40 backdrop-blur-2xl px-12 md:px-24 py-16 rounded-[40px] border border-white/5 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)]">
                     
                     <div className="flex items-center gap-3 mb-16">
                         <div className="w-2 h-2 rounded-full bg-white/50 animate-bounce delay-100" />
                         <span className="text-[#DBDEE1]/60 tracking-[0.3em] font-bold text-xs uppercase">Bağlantı Kuruluyor</span>
                         <div className="w-2 h-2 rounded-full bg-white/50 animate-bounce delay-300" />
                     </div>

                     <div className="flex items-center gap-8 md:gap-20">
                        {/* Current User */}
                        <div className="flex flex-col items-center gap-5">
                           <div className="w-24 h-24 md:w-36 md:h-36 rounded-full ring-4 ring-[#23A559]/80 bg-[#111214] flex items-center justify-center relative shadow-[0_0_50px_rgba(35,165,89,0.2)] overflow-hidden scale-100 transition-transform">
                              <img src={user?.imageUrl ? (user.imageUrl.startsWith('http') ? user.imageUrl : `${API_URL}${user.imageUrl}`) : `https://ui-avatars.com/api/?name=${user?.username || 'S'}&background=random`} className="w-full h-full rounded-full object-cover" alt="" />
                           </div>
                           <span className="text-[#F2F3F5] font-semibold tracking-wide text-lg md:text-2xl drop-shadow-md">{user?.username}</span>
                        </div>
   
                        {/* Smooth Animated Sound Wave Connector */}
                        <div className="hidden md:flex flex-col items-center justify-center w-28">
                            <div className="flex gap-2 items-center h-12">
                                <div className="w-2 bg-[#5865F2] rounded-full animate-[bounce_1.2s_ease-in-out_infinite] shadow-[0_0_15px_rgba(88,101,242,0.8)]" style={{ height: '30%', animationDelay: '0s' }} />
                                <div className="w-2 bg-[#5865F2] rounded-full animate-[bounce_1.2s_ease-in-out_infinite] shadow-[0_0_15px_rgba(88,101,242,0.8)]" style={{ height: '70%', animationDelay: '0.1s' }} />
                                <div className="w-2 bg-[#5865F2] rounded-full animate-[bounce_1.2s_ease-in-out_infinite] shadow-[0_0_15px_rgba(88,101,242,0.8)]" style={{ height: '100%', animationDelay: '0.2s' }} />
                                <div className="w-2 bg-[#5865F2] rounded-full animate-[bounce_1.2s_ease-in-out_infinite] shadow-[0_0_15px_rgba(88,101,242,0.8)]" style={{ height: '70%', animationDelay: '0.3s' }} />
                                <div className="w-2 bg-[#5865F2] rounded-full animate-[bounce_1.2s_ease-in-out_infinite] shadow-[0_0_15px_rgba(88,101,242,0.8)]" style={{ height: '30%', animationDelay: '0.4s' }} />
                            </div>
                        </div>

                        {/* Target User */}
                        {(() => {
                            const targetDM = dms.find(d => d.id === callTargetDMId);
                            const tName = targetDM?.user?.username || "Bağlanıyor...";
                            const tImgUrl = targetDM?.user?.imageUrl;
                            const finalTImg = tImgUrl ? (tImgUrl.startsWith('http') ? tImgUrl : `${API_URL}${tImgUrl}`) : `https://ui-avatars.com/api/?name=${tName}&background=random`;
                            return (
                                <div className="flex flex-col items-center gap-5">
                                   <div className="w-24 h-24 md:w-36 md:h-36 rounded-full ring-4 ring-[#5865F2] bg-[#111214] flex items-center justify-center relative shadow-[0_0_50px_rgba(88,101,242,0.4)] animate-[pulse_2s_infinite] overflow-hidden">
                                      <img src={finalTImg} className="w-full h-full rounded-full object-cover opacity-90 transition-opacity" alt="" />
                                      <div className="absolute inset-0 bg-[#5865F2]/10 mix-blend-overlay"></div>
                                   </div>
                                   <div className="flex flex-col items-center">
                                      <span className="text-[#F2F3F5] font-semibold tracking-wide text-lg md:text-2xl drop-shadow-md">{tName}</span>
                                      <span className="text-[#5865F2] font-bold tracking-widest uppercase text-[10px] mt-2 bg-[#5865F2]/10 px-3 py-1 rounded-full border border-[#5865F2]/20">Aranıyor...</span>
                                   </div>
                                </div>
                            );
                        })()}
                     </div>
                     
                     {/* Modern Pulse Action Button */}
                     <div className="mt-20 relative flex items-center justify-center group">
                       <div className="absolute w-[180%] h-[180%] bg-[#DA373C] rounded-full animate-[ping_2.5s_cubic-bezier(0,0,0.2,1)_infinite] opacity-30 pointer-events-none"></div>
                       <div className="absolute w-[140%] h-[140%] bg-[#DA373C] rounded-full animate-[ping_2.5s_cubic-bezier(0,0,0.2,1)_infinite] opacity-50 pointer-events-none" style={{ animationDelay: '0.5s' }}></div>
                       
                       <button 
                         onClick={handleEndCall} 
                         title="Aramayı Sonlandır" 
                         className="relative z-10 w-20 h-20 bg-[#DA373C] hover:bg-[#a1282c] transition-all rounded-[1.5rem] flex items-center justify-center shadow-[0_15px_40px_rgba(218,55,60,0.6)] hover:scale-110 hover:shadow-[0_20px_50px_rgba(218,55,60,0.8)] duration-300"
                       >
                           <PhoneOff size={32} className="text-white drop-shadow-lg" />
                       </button>
                     </div>
                 </div>
               </div>
            ) : (
               <div className="absolute inset-0 w-full h-full flex flex-col z-10 bg-[#0B0C0E]">
                  <VoiceChannel 
                     channelId={callTargetDMId!} 
                     channelType={callWithVideo ? 'VIDEO' : 'VOICE'} 
                     socket={getSocket(token!)} 
                     initialVideo={callWithVideo} 
                     onLeave={handleEndCall} 
                  />
               </div>
            )}
         </div>
      )}

      {showCategoryModal && (
         <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[2000] p-4 backdrop-blur-sm">
            <div className="bg-[#313338] rounded-3xl w-full max-w-[400px] p-8 shadow-2xl animate-in zoom-in duration-200">
               <h2 className="text-2xl font-black text-white italic tracking-tighter uppercase mb-2">Kategori Oluştur</h2>
               <p className="text-[#949BA4] text-[10px] font-black uppercase mb-6 opacity-60 tracking-widest">KANALLARINI DÜZENLİ TUTMAK İÇİN BİR GRUP ADI BELİRLE</p>
               <input value={categoryName} onChange={e => setCategoryName(e.target.value)} placeholder="Örn: OYUN ODALARI" className="w-full bg-[#1E1F22] text-white p-4 rounded-2xl mb-8 outline-none font-bold italic tracking-tighter uppercase shadow-inner" />
               <div className="flex gap-4">
                  <button onClick={() => setShowCategoryModal(false)} className="flex-1 text-[#949BA4] font-black uppercase text-xs hover:text-white transition">İPTAL</button>
                  <button onClick={handleCreateCategory} className="flex-1 bg-[#5865F2] py-4 rounded-2xl text-white font-black italic tracking-tighter uppercase shadow-xl shadow-[#5865F2]/20">OLUŞTUR</button>
               </div>
            </div>
         </div>
      )}

      {showCreateChannelModal && (
         <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[2000] p-4 backdrop-blur-sm">
            <div className="bg-[#313338] rounded-3xl w-full max-w-[440px] p-10 shadow-2xl animate-in zoom-in duration-200">
               <h2 className="text-2xl font-black text-white italic tracking-tighter uppercase mb-6">Kanal Oluştur</h2>
               
               <div className="space-y-6 mb-10">
                  <div className="space-y-3">
                     <label className="text-[10px] font-black text-[#B5BAC1] uppercase tracking-widest italic tracking-tighter ml-1 opacity-60">KANAL TİPİ</label>
                     <div className="grid grid-cols-1 gap-2">
                        {[
                           { type: 'TEXT', icon: <Hash size={18} />, label: 'Yazılı Kanal', desc: 'Sadece mesajlaşmak için.' },
                           { type: 'VOICE', icon: <Volume2 size={18} />, label: 'Sesli Sohbet', desc: 'Arkadaşlarınla konuşmak için.' },
                           { type: 'VIDEO', icon: <Camera size={18} />, label: 'Video Yayını', desc: 'Ekran paylaşımı ve kamera için.' }
                        ].map((item) => (
                           <div 
                              key={item.type}
                              onClick={() => setNewChannelType(item.type as any)}
                              className={`flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition border-2 ${newChannelType === item.type ? 'bg-[#3F4147] border-[#5865F2] shadow-xl' : 'bg-[#2B2D31] border-transparent hover:bg-[#35373C]'}`}
                           >
                              <div className={`p-2 rounded-xl ${newChannelType === item.type ? 'bg-[#5865F2] text-white' : 'bg-[#1E1F22] text-[#B5BAC1]'}`}>{item.icon}</div>
                              <div className="flex-1">
                                 <div className="text-sm font-black uppercase italic tracking-tighter text-white">{item.label}</div>
                                 <div className="text-[10px] text-[#949BA4] font-bold opacity-60 uppercase">{item.desc}</div>
                              </div>
                              <div className={`w-4 h-4 rounded-full border-2 ${newChannelType === item.type ? 'border-[#5865F2] bg-[#5865F2] border-[4px] bg-white' : 'border-[#3F4147]'}`} />
                           </div>
                        ))}
                     </div>
                  </div>

                  <div className="space-y-3">
                     <label className="text-[10px] font-black text-[#B5BAC1] uppercase tracking-widest italic tracking-tighter ml-1 opacity-60">KANAL İSMİ</label>
                     <input value={newChannelName} onChange={e => setNewChannelName(e.target.value)} placeholder="yeni-kanal" className="w-full bg-[#1E1F22] text-white p-4 rounded-2xl outline-none font-bold italic tracking-tighter uppercase shadow-inner" />
                  </div>
               </div>

               <div className="flex gap-4">
                  <button onClick={() => setShowCreateChannelModal(false)} className="flex-1 text-[#949BA4] font-black uppercase text-xs hover:text-white transition">İPTAL</button>
                  <button onClick={handleCreateChannel} className="flex-1 bg-[#5865F2] py-4 rounded-2xl text-white font-black italic tracking-tighter uppercase shadow-xl shadow-[#5865F2]/20">OLUŞTUR</button>
               </div>
            </div>
         </div>
      )}

      {showServerModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[1000] p-4 backdrop-blur-sm">
           <div className="bg-[#313338] rounded-3xl w-full max-w-[440px] p-10 animate-in zoom-in duration-200 shadow-2xl">
              <h2 className="text-3xl font-black text-white italic tracking-tighter uppercase mb-8 text-center">Sunucu Oluştur</h2>
              <input value={serverName} onChange={e => setServerName(e.target.value)} placeholder="Sunucu İsmi" className="w-full bg-[#1E1F22] text-white p-4 rounded-2xl mb-8 outline-none font-bold uppercase shadow-inner" />
              <button onClick={handleCreateServer} className="w-full bg-[#5865F2] py-4 rounded-2xl text-white font-black italic tracking-tighter uppercase shadow-xl">OLUŞTUR</button>
              <button onClick={() => setShowServerModal(false)} className="w-full text-[#949BA4] text-xs font-bold uppercase mt-4">İPTAL</button>
           </div>
        </div>
      )}

      {activeImage && <ImageModal src={activeImage} onClose={() => setActiveImage(null)} />}
      {viewingProfileId && <UserProfileModal userId={viewingProfileId} onClose={() => setViewingProfileId(null)} />}
    </div>
  );
}
