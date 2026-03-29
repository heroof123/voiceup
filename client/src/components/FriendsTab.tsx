import React, { useEffect, useState } from 'react';
import { useFriendStore } from '../store/useFriendStore';
import { useAuthStore } from '../store/useAuthStore';
import { Check, X, UserPlus, Users, Inbox, MessageSquare, MoreVertical } from 'lucide-react';

interface FriendsTabProps {
  onStartDM: (userId: string) => void;
}

export default function FriendsTab({ onStartDM }: FriendsTabProps) {
  const { user } = useAuthStore();
  const { friends, fetchFriends, sendRequest, acceptRequest, rejectRequest, removeFriend } = useFriendStore();
  const [activeTab, setActiveTab] = useState<'ALL' | 'PENDING' | 'ADD'>('ALL');
  const [addInput, setAddInput] = useState('');
  const [friendSearch, setFriendSearch] = useState('');
  const [reqStatus, setReqStatus] = useState<{ type: 'success' | 'error', msg: string } | null>(null);

  useEffect(() => {
    fetchFriends();
  }, [fetchFriends]);

  const handleSendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addInput.trim()) return;
    try {
      setReqStatus(null);
      await sendRequest(addInput.trim());
      setReqStatus({ type: 'success', msg: 'Arkadaşlık isteği gönderildi!' });
      setAddInput('');
    } catch (error: any) {
      setReqStatus({ type: 'error', msg: error.response?.data?.error || 'İstek gönderilemedi' });
    }
  };

  const getAvatar = (img: string | null, name: string) => {
    if (img) return `http://localhost:3001${img}`;
    return `https://ui-avatars.com/api/?name=${name || 'User'}&background=random`;
  };

  const pendingRequests = friends.filter(f => f.status === 'PENDING');
  const allFriends = friends.filter(f => f.status === 'ACCEPTED');

  return (
    <div className="flex-1 flex flex-col bg-[#313338] h-full overflow-hidden">
      {/* Top Navigation */}
      <div className="h-12 border-b border-[#1E1F22] flex items-center px-6 gap-6 shrink-0 shadow-sm relative z-10 bg-[#313338]">
        <div className="flex items-center gap-2 text-[#F2F3F5] font-bold mr-4">
          <Users size={24} className="text-[#80848E]" />
          <span>Arkadaşlar</span>
        </div>
        
        <div className="w-px h-6 bg-[#3F4147]" />

        <div className="flex items-center gap-4 text-sm font-bold">
          <button 
            onClick={() => setActiveTab('ALL')} 
            className={`px-3 py-1 transition rounded-md ${activeTab === 'ALL' ? 'bg-[#404249] text-white' : 'text-[#B5BAC1] hover:text-[#DBDEE1] hover:bg-[#35373C]'}`}
          >
            Tümü
          </button>
          <button 
            onClick={() => setActiveTab('PENDING')} 
            className={`px-3 py-1 transition rounded-md flex items-center gap-1.5 ${activeTab === 'PENDING' ? 'bg-[#404249] text-white' : 'text-[#B5BAC1] hover:text-[#DBDEE1] hover:bg-[#35373C]'}`}
          >
            Bekleyenler
            {pendingRequests.length > 0 && <span className="bg-[#DA373C] text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full leading-none">{pendingRequests.length}</span>}
          </button>
          <button 
            onClick={() => setActiveTab('ADD')} 
            className={`px-3 py-1 transition rounded-md font-bold ${activeTab === 'ADD' ? 'text-[#23A559] bg-[#23A559]/10' : 'bg-[#23A559] hover:bg-[#1a8044] text-white'}`}
          >
            Arkadaş Ekle
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 py-8 custom-scrollbar">
        {activeTab === 'ADD' && (
           <div className="max-w-2xl">
              <h2 className="text-[#F2F3F5] font-bold text-lg mb-2 uppercase tracking-tight">Arkadaş Ekle</h2>
              <p className="text-[#B5BAC1] text-sm mb-4">Arkadaşlarını kullanıcı ID'si veya Email adresi ile ekleyebilirsin.</p>
              <form onSubmit={handleSendRequest} className="relative group">
                <input 
                  type="text" 
                  title="Arkadaş Ekle"
                  value={addInput} 
                  onChange={e => {
                    setAddInput(e.target.value);
                    setReqStatus(null);
                  }} 
                  placeholder="Kullanıcı Email veya UID'sini girerek Arkadaş Ekle" 
                  className={`w-full bg-[#1E1F22] border rounded-lg pl-4 pr-32 py-3 text-[#DBDEE1] outline-none transition focus:border-[#5865F2] ${reqStatus?.type === 'error' ? 'border-[#DA373C]' : reqStatus?.type === 'success' ? 'border-[#23A559]' : 'border-transparent'}`}
                />
                <button 
                  type="submit" 
                  disabled={!addInput.trim()} 
                  className="absolute right-2 top-2 bottom-2 bg-[#5865F2] hover:bg-[#4752C4] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium px-4 rounded transition"
                >
                  İstek Gönder
                </button>
              </form>
              {reqStatus && (
                <div className={`mt-4 p-4 rounded-lg flex items-center justify-between border ${reqStatus.type === 'error' ? 'bg-[#DA373C]/10 border-[#DA373C]/20 text-[#DA373C]' : 'bg-[#23A559]/10 border-[#23A559]/20 text-[#23A559]'}`}>
                  <span className="text-sm font-bold uppercase flex items-center gap-2">
                    {reqStatus.type === 'error' ? <X size={16} /> : <Check size={16} />}
                    {reqStatus.msg}
                  </span>
                </div>
              )}

              <div className="mt-12 flex flex-col items-center justify-center text-center opacity-30">
                  <UserPlus size={120} className="text-[#B5BAC1] mb-6 stroke-[1px]" />
                  <p className="text-[#B5BAC1] text-sm font-medium">Arkadaşlarınla konuşmaya başlamak için onları eklemelisin.</p>
              </div>
           </div>
        )}

        {activeTab === 'PENDING' && (
           <div className="max-w-3xl">
              <h2 className="text-[#949BA4] font-bold text-xs uppercase tracking-wider mb-4">Bekleyen İstekler — {pendingRequests.length}</h2>
              {pendingRequests.length === 0 ? (
                 <div className="mt-20 flex flex-col items-center justify-center text-center opacity-40">
                     <Inbox size={120} className="text-[#B5BAC1] mb-6 stroke-[1px]" />
                     <p className="text-[#B5BAC1] font-medium">Bekleyen arkadaşlık isteğin yok. Burası şimdilik sessiz.</p>
                 </div>
              ) : (
                <div className="space-y-1">
                   {pendingRequests.map(req => {
                      const isIncoming = req.user1.id !== user?.id;
                      const otherUser = isIncoming ? req.user1 : req.user2;

                      return (
                         <div key={req.id} className="flex items-center justify-between p-3 hover:bg-[#35373C] rounded-lg group border-t border-[#3F4147]/10 transition duration-150">
                            <div className="flex items-center gap-3">
                               <img src={getAvatar(otherUser.imageUrl, otherUser.username)} alt="" className="w-10 h-10 rounded-full bg-[#1E1F22] object-cover" />
                               <div className="flex flex-col">
                                  <span className="text-[#F2F3F5] font-bold">{otherUser.displayName || otherUser.username}</span>
                                  <span className="text-[#B5BAC1] text-xs font-medium">{isIncoming ? 'Gelen Arkadaşlık İsteği' : 'Giden Arkadaşlık İsteği'}</span>
                               </div>
                            </div>
                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition duration-150">
                               {isIncoming ? (
                                  <>
                                     <button onClick={() => acceptRequest(req.id)} className="w-9 h-9 flex items-center justify-center rounded-full bg-[#313338] text-[#23A559] hover:bg-[#232428] transition shadow-md" title="Kabul Et">
                                        <Check size={20} />
                                     </button>
                                     <button onClick={() => rejectRequest(req.id)} className="w-9 h-9 flex items-center justify-center rounded-full bg-[#313338] text-[#ED4245] hover:bg-[#232428] transition shadow-md" title="Yoksay">
                                        <X size={20} />
                                     </button>
                                  </>
                               ) : (
                                  <button onClick={() => removeFriend(req.id)} className="w-9 h-9 flex items-center justify-center rounded-full bg-[#313338] text-[#B5BAC1] hover:text-[#ED4245] hover:bg-[#232428] transition shadow-md" title="İstek İptal Et">
                                      <X size={20} />
                                  </button>
                               )}
                            </div>
                         </div>
                      );
                   })}
                </div>
              )}
           </div>
        )}

        {activeTab === 'ALL' && (
           <div className="max-w-3xl">
              <div className="mb-6 flex items-center justify-between border-b border-[#3F4147]/30 pb-4">
                <h2 className="text-[#949BA4] font-bold text-xs uppercase tracking-wider">Tüm Arkadaşlar — {allFriends.length}</h2>
                <div className="relative group">
                  <input 
                    type="text" 
                    placeholder="Ara..." 
                    title="Arkadaş Ara"
                    value={friendSearch}
                    onChange={e => setFriendSearch(e.target.value)}
                    className="bg-[#1E1F22] rounded-md text-sm px-3 py-1.5 text-[#DBDEE1] outline-none border border-transparent focus:border-[#5865F2] w-48 transition-all"
                  />
                </div>
              </div>
              {allFriends.filter(f => {
                const other = f.user1.id === user?.id ? f.user2 : f.user1;
                return other.username.toLowerCase().includes(friendSearch.toLowerCase()) || 
                       (other.displayName && other.displayName.toLowerCase().includes(friendSearch.toLowerCase()));
              }).length === 0 ? (
                 <div className="mt-20 flex flex-col items-center justify-center text-center opacity-40">
                     <Users size={120} className="text-[#B5BAC1] mb-6 stroke-[1px]" />
                     <p className="text-[#B5BAC1] font-medium">Buralar çok sessiz... Kimseyi bulamadık.</p>
                 </div>
              ) : (
                <div className="space-y-1">
                   {allFriends.filter(f => {
                      const other = f.user1.id === user?.id ? f.user2 : f.user1;
                      return other.username.toLowerCase().includes(friendSearch.toLowerCase()) || 
                             (other.displayName && other.displayName.toLowerCase().includes(friendSearch.toLowerCase()));
                   }).map(f => {
                      const otherUser = f.user1.id === user?.id ? f.user2 : f.user1;
                      return (
                         <div key={f.id} onClick={() => onStartDM(otherUser.id)} className="flex items-center justify-between p-3 hover:bg-[#35373C] rounded-lg group border-t border-[#3F4147]/10 transition duration-150 cursor-pointer">
                            <div className="flex items-center gap-3">
                               <div className="relative">
                                 <img src={getAvatar(otherUser.imageUrl, otherUser.username)} alt="" className="w-10 h-10 rounded-full bg-[#1E1F22] object-cover" />
                                 <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-[3px] border-[#313338] bg-[#23A559]" title="Çevrimiçi" />
                               </div>
                               <div className="flex flex-col">
                                  <span className="text-[#F2F3F5] font-bold flex items-center gap-1.5">
                                     {otherUser.displayName || otherUser.username}
                                     <span className="text-[#949BA4] text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">#{otherUser.username}</span>
                                  </span>
                                  <span className="text-[#B5BAC1] text-xs font-semibold">Çevrimiçi</span>
                               </div>
                            </div>
                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition duration-150">
                               <button onClick={(e) => { e.stopPropagation(); onStartDM(otherUser.id); }} className="w-9 h-9 flex items-center justify-center rounded-full bg-[#313338] text-[#B5BAC1] hover:text-[#F2F3F5] hover:bg-[#232428] transition shadow-md" title="Mesaj Gönder">
                                  <MessageSquare size={20} />
                               </button>
                               <button className="w-9 h-9 flex items-center justify-center rounded-full bg-[#313338] text-[#B5BAC1] hover:text-[#F2F3F5] hover:bg-[#232428] transition shadow-md" title="Daha Fazla">
                                  <MoreVertical size={20} />
                               </button>
                            </div>
                         </div>
                      );
                   })}
                </div>
              )}
           </div>
        )}

      </div>
    </div>
  );
}
