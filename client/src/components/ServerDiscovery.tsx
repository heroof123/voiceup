import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Compass, Users, Search, Sparkles, Hash } from 'lucide-react';
import { useServerStore } from '../store/useServerStore';
import { Server } from '../store/useServerStore';

interface PublicServer {
  id: string;
  name: string;
  imageUrl: string | null;
  inviteCode: string;
  _count: { members: number; channels: number };
}

interface ServerDiscoveryProps {
  token: string | null;
  getAvatarUrl: (img?: string | null, name?: string) => string;
  onJoinServer: (server: Server) => void;
  onClose?: () => void;
}

const API_URL = 'http://localhost:3001';

export default function ServerDiscovery({ token, getAvatarUrl, onJoinServer }: ServerDiscoveryProps) {
  const { servers } = useServerStore();
  const [publicServers, setPublicServers] = useState<PublicServer[]>([]);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchServers = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/servers/discover`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setPublicServers(res.data);
      } catch (e) {
        console.error('Discovery failed:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchServers();
  }, [token]);

  const filteredServers = useMemo(() => {
    if (!searchQuery) return publicServers;
    return publicServers.filter(s => 
      s.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [publicServers, searchQuery]);

  const handleJoin = async (inviteCode: string) => {
    setJoining(inviteCode);
    try {
      const res = await axios.post(`${API_URL}/api/servers/join/${inviteCode}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      onJoinServer(res.data);
    } catch (e: any) {
      alert(e.response?.data?.error || 'Katılınamadı');
    } finally {
      setJoining(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#313338]">
      {/* Search Header Section */}
      <div className="relative h-64 shrink-0 overflow-hidden bg-[#1E1F22] flex flex-col items-center justify-center p-6 text-center">
        <div className="absolute inset-0 opacity-20 pointer-events-none">
           <img src="https://images.unsplash.com/photo-1533134486753-c833f0ed4866?q=80&w=2070&auto=format&fit=crop" className="w-full h-full object-cover" alt="discover-bg" />
        </div>
        <div className="relative z-10 flex flex-col items-center max-w-2xl w-full">
           <div className="bg-[#5865F2] text-white p-3 rounded-3xl shadow-2xl mb-6 flex items-center gap-2 animate-in zoom-in duration-500">
             <Compass size={32} />
           </div>
           <h1 className="text-4xl font-black text-white mb-2 uppercase tracking-tighter italic">Yeni Dünyaları Keşfet</h1>
           <p className="text-[#DBDEE1] font-medium opacity-80 mb-8 max-w-md">En sevdiğin toplulukları bul ve yeni insanlarla tanışmaya başla.</p>
           
           <div className="relative w-full shadow-2xl group">
             <div className="absolute inset-y-0 left-4 flex items-center text-[#B5BAC1] group-focus-within:text-[#5865F2] transition-colors pointer-events-none">
               <Search size={22} />
             </div>
             <input
               type="text"
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               placeholder="Bir topluluk ara..."
               className="w-full bg-[#2B2D31] text-white pl-12 pr-4 py-4 rounded-xl outline-none focus:ring-2 focus:ring-[#5865F2] transition-all font-medium text-lg placeholder:text-[#949BA4]"
             />
           </div>
        </div>
      </div>

      {/* Servers List Area */}
      <div className="flex-1 overflow-y-auto px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/5">
             <div className="flex items-center gap-4">
               <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                 <Sparkles className="text-yellow-400" size={20} /> Öne Çıkan Topluluklar
               </h2>
               <div className="h-4 w-px bg-white/10" />
               <span className="text-[#949BA4] text-sm font-medium">{filteredServers.length} sunucu bulundu</span>
             </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center h-48 gap-4">
              <div className="w-12 h-12 border-4 border-[#5865F2] border-t-transparent rounded-full animate-spin" />
              <span className="text-[#949BA4] font-medium animate-pulse">Topluluklar Getiriliyor...</span>
            </div>
          ) : filteredServers.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-80 text-[#949BA4] gap-4 bg-black/10 rounded-3xl border-2 border-dashed border-white/5">
              <div className="p-6 bg-white/5 rounded-full">
                <Compass size={64} className="opacity-20" />
              </div>
              <div className="text-center">
                <p className="font-black text-white text-xl uppercase tracking-widest italic opacity-40">Kayıt Bulunamadı</p>
                <p className="max-w-xs text-sm mt-1 opacity-60">Aramanı değiştirmeyi dene veya sonra tekrar kontrol et.</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 hover:translate-y-0 transition-transform">
              {filteredServers.map(server => {
                const alreadyJoined = servers.some(s => s.id === server.id);
                return (
                  <div key={server.id} className="bg-[#2B2D31] rounded-2xl overflow-hidden hover:bg-[#383A40] transition duration-300 group cursor-pointer border border-white/5 shadow-lg flex flex-col hover:shadow-2xl hover:-translate-y-1">
                    <div className="h-28 bg-gradient-to-br from-[#5865F2] via-[#7289DA] to-[#4752C4] flex items-center justify-center relative overflow-hidden shrink-0">
                      <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                       <img
                        src={getAvatarUrl(server.imageUrl, server.name)}
                        alt={server.name}
                        className="w-20 h-20 rounded-full object-cover border-4 border-[#2B2D31] relative z-10 shadow-2xl transition duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Hash size={16} className="text-[#5865F2]" />
                        <div className="font-black text-white truncate text-lg tracking-tight uppercase italic">{server.name}</div>
                      </div>
                      <div className="text-[#B5BAC1] text-xs line-clamp-2 min-h-[32px] opacity-70 font-medium mb-4 leading-relaxed">
                        Hoşgeldin! {server.name} topluluğunda sohbet edebilir ve yeniliklerden haberdar olabilirsin.
                      </div>
                      
                      <div className="mt-auto flex items-center justify-between pt-4 border-t border-white/5">
                        <div className="flex items-center gap-1.5 text-xs text-[#949BA4] font-bold">
                          <Users size={14} className="text-[#23A559]" />
                          <span>{server._count?.members || 0} ÜYE</span>
                        </div>
                        <button
                          onClick={() => !alreadyJoined && handleJoin(server.inviteCode)}
                          disabled={alreadyJoined || joining === server.inviteCode}
                          className={`px-6 py-2 rounded-xl text-xs font-black transition-all duration-300 uppercase italic shadow-sm ${
                            alreadyJoined
                              ? 'bg-[#383A40] text-[#949BA4] opacity-50 cursor-default'
                              : 'bg-[#5865F2] hover:bg-[#4752C4] text-white hover:scale-105 active:scale-95'
                          }`}
                        >
                          {alreadyJoined ? 'Zaten Katıldın' : joining === server.inviteCode ? 'Katılıyor...' : 'Katıl'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
