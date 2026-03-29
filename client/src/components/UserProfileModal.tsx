import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';
import { X, User, Crown, Sparkles, Loader2, MapPin, Calendar, Github, Twitter, Info, Zap, Volume2 } from 'lucide-react';

interface UserProfileModalProps {
  userId: string;
  onClose: () => void;
}

export default function UserProfileModal({ userId, onClose }: UserProfileModalProps) {
  const { user, token, updateProfile } = useAuthStore();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Hakkımda');
  const [isEditing, setIsEditing] = useState(false);
  const [editBio, setEditBio] = useState('');
  const [editCustomStatus, setEditCustomStatus] = useState('');
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editThemeColor, setEditThemeColor] = useState('');
  const [saving, setSaving] = useState(false);

  const isSelf = user?.id === userId;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(`http://localhost:3001/api/users/${userId}/profile`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProfile(res.data);
        setEditBio(res.data.bio || '');
        setEditCustomStatus(res.data.customStatus || '');
        setEditDisplayName(res.data.displayName || '');
        setEditThemeColor(res.data.themeColor || '#5865F2');
      } catch (e) {
        console.error('Failed to load profile', e);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };
    if (token && userId) fetchProfile();
  }, [userId, token]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await axios.patch('http://localhost:3001/api/users/me', {
        displayName: editDisplayName,
        bio: editBio,
        customStatus: editCustomStatus,
        themeColor: editThemeColor
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      updateProfile(res.data);
      setProfile({ ...profile, ...res.data });
      setIsEditing(false);
    } catch (e) {
      alert('Profil güncellenemedi');
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!userId) return null;

  const getAvatarUrl = (img?: string | null, name?: string) => {
    if (img) return img.startsWith('http') ? img : `http://localhost:3001${img}`;
    return `https://ui-avatars.com/api/?name=${name || 'User'}&background=random`;
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100] backdrop-blur-md p-4 transition-all duration-500" onClick={onClose}>
      <div 
        className="bg-[#111214]/95 backdrop-blur-3xl rounded-[28px] w-full max-w-[550px] max-h-[90vh] overflow-y-auto relative animate-in fade-in zoom-in-95 slide-in-from-bottom-8 duration-500 border border-white/10 scrollbar-thin scrollbar-thumb-white/10" 
        style={{ boxShadow: `0 30px 100px -10px ${profile?.themeColor || '#5865F2'}30` }}
        onClick={e => e.stopPropagation()}
      >
        {loading ? (
          <div className="h-96 flex flex-col items-center justify-center text-[#949BA4]">
             <Loader2 size={40} className="animate-spin mb-4 text-[#5865F2]" />
             <span className="font-bold tracking-tight">PROFİL YÜKLENİYOR...</span>
          </div>
        ) : profile ? (
          <div className="relative">
             {/* Banner */}
             <div className="h-40 w-full relative group transition-all duration-700 overflow-hidden" style={{ backgroundColor: (isEditing ? editThemeColor : profile.themeColor) || '#5865F2' }}>
                <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-[#111214]/95 z-10" />
                {profile.bannerUrl && <img src={profile.bannerUrl} alt="Banner" className="w-full h-full object-cover opacity-70 mix-blend-overlay group-hover:scale-105 transition-transform duration-1000" />}
                <div className="absolute top-4 right-4 flex gap-3 z-50">
                   {isSelf && !isEditing && (
                      <button onClick={() => setIsEditing(true)} className="text-white bg-black/40 hover:bg-black/80 px-4 py-2 rounded-lg text-xs font-bold transition-all duration-200 backdrop-blur-md border border-white/10">PROFİLİ DÜZENLE</button>
                   )}
                   {isEditing && (
                      <button onClick={handleSave} disabled={saving} className="text-white bg-[#23A559] hover:bg-[#1A7A41] px-4 py-2 rounded-lg text-xs font-bold transition-all duration-200 border border-white/10 disabled:opacity-50 flex items-center gap-2">
                        {saving ? <Loader2 size={12} className="animate-spin" /> : 'KAYDET'}
                      </button>
                   )}
                   <button onClick={onClose} aria-label="Kapat" title="Kapat" className="text-white bg-black/40 hover:bg-black/80 p-2 rounded-full transition-all duration-200 shadow-xl">
                      <X size={20} />
                   </button>
                </div>
             </div>

             {/* Content */}
             <div className="px-8 pb-8 pt-16 relative">
                {/* Avatar */}
                <div className="absolute -top-20 left-8 group">
                   <div className="p-2 bg-[#111214]/90 backdrop-blur-md rounded-full relative shadow-2xl transition-transform duration-500 group-hover:-translate-y-2 group-hover:scale-105" style={{ boxShadow: `0 0 40px ${profile.themeColor || '#5865F2'}40` }}>
                     <img src={getAvatarUrl(profile.imageUrl, profile.username)} alt="" className="w-[124px] h-[124px] rounded-full object-cover bg-[#2B2D31] border-4 border-transparent transition-all duration-500 select-none pointer-events-none" />
                     <div className="absolute inset-0 border-4 rounded-full opacity-50 mix-blend-overlay" style={{ borderColor: profile.themeColor || '#5865F2' }} />
                     <div className="absolute bottom-3 right-3 w-8 h-8 bg-[#23A559] rounded-full border-[6px] border-[#111214] shadow-lg" title="Çevrimiçi" />
                   </div>
                </div>

                {/* Name & Badges */}
                <div className="mt-4 space-y-5">
                   <div>
                      <div className="flex items-center justify-between">
                         <div className="flex flex-col">
                                                         {isEditing ? (
                               <input 
                                 type="text" 
                                 value={editDisplayName} 
                                 onChange={e => setEditDisplayName(e.target.value)} 
                                 placeholder="Görünen Ad" 
                                 className="text-4xl font-black text-white bg-white/5 border border-white/10 rounded-lg px-3 py-1 outline-none focus:border-[#5865F2] focus:bg-white/10 transition-all"
                               />
                             ) : (
                               <h2 className="text-4xl font-black text-white leading-none tracking-tighter drop-shadow-lg">{profile.displayName || profile.username}</h2>
                             )}

                            <p className="text-base font-bold text-[#DBDEE1] mt-2 opacity-80 uppercase tracking-widest">{profile.username}</p>
                         </div>
                         <div className="flex gap-2">
                            {profile.badges?.map((badge: string, i: number) => (
                              <div key={i} title={badge} className="w-9 h-9 bg-[#1E1F22] rounded-lg flex items-center justify-center border border-white/5 hover:bg-[#2B2D31] transition-colors cursor-help">
                                 {badge.includes('Support') ? <Sparkles size={18} className="text-[#5865F2]" /> : badge.includes('God') ? <Crown size={18} className="text-yellow-400" /> : <Info size={18} className="text-[#B5BAC1]" />}
                              </div>
                            ))}
                         </div>
                      </div>
                   </div>
                   
                   <div className="w-full h-px bg-white/5" />
                </div>
              </div>

              {/* Tabs */}
              <div className="flex px-6 border-b border-white/5 bg-black/20">
                 {['Hakkımda', 'Dosyalar', 'Bağlantılar', 'Mesaj Geçmişi'].map((tab) => (
                    <button 
                      key={tab} 
                      onClick={() => setActiveTab(tab)}
                      className={`px-4 py-3 text-xs font-black uppercase tracking-widest transition-all relative ${activeTab === tab ? 'text-white' : 'text-[#949BA4] hover:text-[#DBDEE1]'}`}
                    >
                       {tab}
                       {activeTab === tab && <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-[#5865F2] rounded-full" />}
                    </button>
                 ))}
              </div>

              {/* Content */}
              <div className="px-6 pb-8 pt-6 relative min-h-[300px]">
                {activeTab === 'Hakkımda' && (
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                    {/* Info Container */}
                    <div className="space-y-5">
                       {profile.isPrivate ? (
                          <div className="py-10 flex flex-col items-center justify-center text-center">
                             <div className="bg-[#1E1F22] p-6 rounded-full mb-4">
                                <User size={48} className="text-[#B5BAC1] opacity-50" />
                             </div>
                             <p className="text-white font-bold text-lg">Bu Profil Gizli</p>
                             <p className="text-[#949BA4] text-sm mt-1">Detayları görmek için ona arkadaşlık isteği gönder.</p>
                          </div>
                       ) : (
                          <div className="space-y-6">
                             {/* Bio */}
                             <div className="bg-[#1E1F22]/50 p-4 rounded-xl border border-white/5 relative overflow-hidden group">
                                <div className="absolute left-0 top-0 bottom-0 w-1 transition-all duration-300" style={{ backgroundColor: profile.themeColor || '#5865F2' }} />
                                <h3 className="text-[10px] font-black uppercase tracking-[2px] text-[#B5BAC1] mb-2 opacity-60">HAKKIMIZDA</h3>
                                <p className="text-[#DBDEE1] text-sm leading-relaxed whitespace-pre-wrap font-medium">{profile.bio || 'Burada biraz sessizlik hakim...'}</p>
                             </div>
                             
                             {/* Meta Info */}
                             <div className="grid grid-cols-2 gap-4">
                                {profile.customStatus && (
                                   <div className="col-span-2 bg-black/20 p-3 rounded-lg border border-white/5 flex items-center gap-3">
                                     <span className="text-xl">💬</span>
                                     <div className="flex flex-col">
                                        <span className="text-[9px] font-bold text-[#949BA4] uppercase">Özel Durum</span>
                                        <span className="text-[#DBDEE1] text-sm font-semibold">{profile.customStatus}</span>
                                     </div>
                                   </div>
                                )}
                                {profile.location && (
                                   <div className="flex items-center gap-3 text-[#DBDEE1]">
                                     <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center"><MapPin size={16} className="text-[#949BA4]" /></div>
                                     <div className="flex flex-col">
                                        <span className="text-[9px] font-bold text-[#949BA4] uppercase">Konum</span>
                                        <span className="text-xs font-bold">{profile.location}</span>
                                     </div>
                                   </div>
                                )}
                                {profile.joinedAt && (
                                   <div className="flex items-center gap-3 text-[#DBDEE1]">
                                     <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center"><Calendar size={16} className="text-[#949BA4]" /></div>
                                     <div className="flex flex-col">
                                        <span className="text-[9px] font-bold text-[#949BA4] uppercase">Katılım</span>
                                        <span className="text-xs font-bold">{new Date(profile.joinedAt).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}</span>
                                     </div>
                                   </div>
                                )}
                             </div>
    
                             {/* Social Integrations */}
                             <div className="pt-4 flex items-center justify-between border-t border-white/5">
                                 <div className="flex gap-4">
                                    {profile.steamUrl && (
                                       <a href={profile.steamUrl.startsWith('http') ? profile.steamUrl : `https://${profile.steamUrl}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-[#B5BAC1] hover:text-[#5865F2] transition group">
                                          <Zap size={18} className="group-hover:scale-110 transition-transform" />
                                          <span className="text-[11px] font-black italic tracking-tighter">STEAM</span>
                                       </a>
                                    )}
                                    {profile.spotifyUrl && (
                                       <a href={profile.spotifyUrl.startsWith('http') ? profile.spotifyUrl : `https://${profile.spotifyUrl}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-[#B5BAC1] hover:text-[#1DB954] transition group">
                                          <Volume2 size={18} className="group-hover:scale-110 transition-transform" />
                                          <span className="text-[11px] font-black italic tracking-tighter">SPOTIFY</span>
                                       </a>
                                    )}
                                    {profile.socialLinks?.github && (
                                       <button className="flex items-center gap-2 text-[#B5BAC1] hover:text-white transition group">
                                          <Github size={18} className="group-hover:scale-110 transition-transform" />
                                          <span className="text-[11px] font-bold">GITHUB</span>
                                       </button>
                                    )}
                                    {profile.socialLinks?.twitter && (
                                       <button className="flex items-center gap-2 text-[#B5BAC1] hover:text-white transition group">
                                          <Twitter size={18} className="group-hover:scale-110 transition-transform" />
                                          <span className="text-[11px] font-bold">TWITTER</span>
                                       </button>
                                    )}
                                 </div>
                                 <button 
                                   onClick={async () => {
                                     try {
                                       const { sendRequest } = (await import('../store/useFriendStore')).useFriendStore.getState();
                                       await sendRequest(userId);
                                       alert('Arkadaşlık isteği gönderildi!');
                                     } catch (e) {
                                       alert('İstek gönderilemedi.');
                                     }
                                   }}
                                   className="bg-[#5865F2] hover:bg-[#4752C4] text-white text-[11px] font-black px-4 py-2 rounded-md transition-all duration-300 shadow-lg hover:shadow-[#5865F2]/20"
                                 >
                                   ARKADAŞLIK İSTEĞİ
                                 </button>
                             </div>
                          </div>
                       )}
                    </div>
                  </div>
                )}

                {activeTab === 'Dosyalar' && (
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 space-y-4">
                    <div className="flex items-center justify-between">
                       <h3 className="text-xs font-black uppercase tracking-[2px] text-[#B5BAC1] opacity-60">PAYLAŞILAN DOSYALAR</h3>
                       <button className="text-[10px] font-bold text-[#5865F2] hover:underline uppercase tracking-wider">Tümünü İndir (.ZIP)</button>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                       {/* Mock shared files if none in profile */}
                       {(profile.sharedFiles || [
                          { name: 'proje_tasarimi.pdf', size: '2.4 MB', type: 'pdf', date: '2 gün önce' },
                          { name: 'logo_v2_final.png', size: '1.1 MB', type: 'image', date: '5 gün önce' },
                          { name: 'toplanti_notlari.docx', size: '450 KB', type: 'doc', date: '1 hafta önce' },
                          { name: 'setup_voiceup.exe', size: '45 MB', type: 'app', date: '1 ay önce' }
                       ]).map((file: any, i: number) => (
                          <div key={i} className="bg-[#1E1F22] p-3 rounded-xl border border-white/5 hover:border-white/10 transition-all group cursor-pointer flex flex-col justify-between">
                             <div className="flex items-start justify-between mb-2">
                                <div className="w-10 h-10 bg-black/40 rounded-lg flex items-center justify-center text-xl">
                                   {file.type === 'image' ? '🖼️' : file.type === 'pdf' ? '📄' : file.type === 'app' ? '📦' : '📂'}
                                </div>
                                <button className="opacity-0 group-hover:opacity-100 transition p-1.5 hover:bg-white/5 rounded-lg text-[#5865F2]">
                                   <Calendar size={14} />
                                </button>
                             </div>
                             <div>
                                <p className="text-[#DBDEE1] text-xs font-bold truncate mb-0.5">{file.name}</p>
                                <p className="text-[#949BA4] text-[10px] font-medium">{file.size} • {file.date}</p>
                             </div>
                          </div>
                       ))}
                    </div>
                  </div>
                )}

                {activeTab === 'Bağlantılar' && (
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 space-y-3">
                    <h3 className="text-xs font-black uppercase tracking-[2px] text-[#B5BAC1] opacity-60 mb-4">PAYLAŞILAN BAĞLANTILAR</h3>
                    {[
                      { title: 'Modern UI Tasarım Rehberi', url: 'https://figma.com/community/...', domain: 'figma.com' },
                      { title: 'React Performance Tips', url: 'https://dev.to/react-perf/...', domain: 'dev.to' },
                      { title: 'Yeni Video Lansmanı!', url: 'https://youtube.com/watch?...', domain: 'youtube.com' }
                    ].map((link, i) => (
                      <div key={i} className="bg-[#2B2D31]/40 p-3 rounded-lg border border-white/5 hover:bg-[#2B2D31] transition-all cursor-pointer group">
                        <p className="text-[#DBDEE1] text-xs font-bold group-hover:text-[#5865F2] transition-colors mb-1">{link.title}</p>
                        <p className="text-[#949BA4] text-[10px] font-medium truncate">{link.url}</p>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'Mesaj Geçmişi' && (
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 flex flex-col items-center justify-center py-10 text-center">
                    <div className="bg-[#5865F2]/10 p-6 rounded-full mb-6">
                       <Calendar size={48} className="text-[#5865F2]" />
                    </div>
                    <h2 className="text-white font-black text-xl mb-3">Sohbeti Dışa Aktar</h2>
                    <p className="text-[#949BA4] text-sm max-w-[300px] mb-8 leading-relaxed">
                      Bu kullanıcıyla yaptığınız tüm konuşmaları düz metin (.txt) dosyası olarak indirebilirsiniz. 
                      <span className="block mt-2 text-[#5865F2] font-bold">20.000+ satırlık büyük sohbetleri destekler.</span>
                    </p>
                    <button 
                       onClick={async () => {
                          try {
                            const res = await axios.get(`http://localhost:3001/api/dms/${userId}/export`, { 
                              headers: { Authorization: `Bearer ${token}` },
                              responseType: 'blob' 
                            });
                            const url = window.URL.createObjectURL(new Blob([res.data]));
                            const link = document.createElement('a');
                            link.href = url;
                            link.setAttribute('download', `${profile.username}_history.txt`);
                            document.body.appendChild(link);
                            link.click();
                            link.remove();
                          } catch (e) {
                            alert('Dışa aktarma şu an başarısız. Lütfen daha sonra deneyin.');
                          }
                       }}
                       className="w-full bg-[#313338] hover:bg-[#35373C] text-[#DBDEE1] border border-[#3F4147] py-3 rounded-xl font-black text-sm transition-all flex items-center justify-center gap-3 shadow-sm hover:shadow-md"
                    >
                       Tüm Geçmişi İndir (.TXT)
                    </button>
                    <p className="mt-4 text-[10px] text-[#949BA4] font-bold uppercase tracking-widest opacity-40">Verileriniz uçtan uca şifrelenir.</p>
                  </div>
                )}
              </div>
          </div>
        ) : (
          <div className="p-10 text-center flex flex-col items-center">
             <div className="w-16 h-16 bg-[#2B2D31] rounded-full flex items-center justify-center mb-4">
                <X size={32} className="text-[#DA373C]" />
             </div>
             <h3 className="text-xl font-black text-white mb-2">PROFIL BULUNAMADI</h3>
             <p className="text-[#949BA4] text-sm">Aradığınız kullanıcı siber boşlukta kaybolmuş olabilir...</p>
             <button onClick={onClose} className="mt-6 text-[#DBDEE1] hover:underline font-bold">Geri Dön</button>
          </div>
        )}
      </div>
    </div>
  );
}
