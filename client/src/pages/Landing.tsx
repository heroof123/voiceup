import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mic, MessageSquare, Users, Shield, Zap, Sparkles, ChevronRight, X, Hash, Image as ImageIcon, Smile, Settings, Phone, Video, Search, Music } from 'lucide-react';

export default function Landing() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalData, setModalData] = useState({ title: '', description: '', icon: null as any });
  const [activeChannel, setActiveChannel] = useState('genel-sohbet');

  const MOCK_CHANNELS: any = {
    'genel-sohbet': {
      type: 'text', name: 'genel-sohbet', icon: Hash,
      messages: [
        { user: 'Caner', color: 'from-rose-500 to-orange-400', time: '14:02', text: 'Selam arkadaşlar! Platform efsane görünüyor, arayüze bayıldım 🤩' },
        { user: 'Sistem', isBot: true, color: 'from-indigo-500 to-purple-500', icon: Zap, time: '14:05', text: 'VoiceUp Beta sürümüne hoş geldin! İlk mesajını gönderdin. Arayüzde gezinebilirsin.', image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80' }
      ]
    },
    'duyurular': {
      type: 'text', name: 'duyurular', icon: Hash,
      messages: [
        { user: 'Admin', isBot: true, color: 'from-fuchsia-500 to-pink-500', icon: Shield, time: 'Dün 09:00', text: '📢 VoiceUp V1 yayınlandı! Artık kesintisiz sesli iletişim özelliklerini kullanabilirsiniz.' },
        { user: 'Admin', isBot: true, color: 'from-fuchsia-500 to-pink-500', icon: Shield, time: 'Dün 09:05', text: 'Karşılaştığınız hataları bize iletmeyi unutmayın. Sınırsız sohbetin tadını çıkarın! 🚀' }
      ]
    },
    'Lobi Seçimi': {
      type: 'voice', name: 'Lobi Seçimi', icon: Mic,
      users: [
        { name: 'Caner', color: 'from-rose-500 to-orange-400', speaking: true },
        { name: 'Ahmet', color: 'from-blue-500 to-cyan-400', speaking: false },
        { name: 'Zeynep', color: 'from-emerald-500 to-teal-400', speaking: false }
      ]
    },
    'Oyuncular Odası': {
      type: 'voice', name: 'Oyuncular Odası', icon: Mic,
      users: [
        { name: 'GamerBoi', color: 'from-purple-500 to-indigo-500', speaking: true },
        { name: 'Kaan_Pro', color: 'from-yellow-400 to-orange-500', speaking: true }
      ]
    }
  };

  const features = [
    {
      title: "Kristal Netliğinde Ses",
      description: "Özel ses sıkıştırma algoritmalarımız ile gecikmesiz, dünyanın öbür ucundaki arkadaşınızla yan yanaymış gibi kesintisiz iletişim deneyimi.",
      icon: <Mic className="w-8 h-8 text-indigo-400" />
    },
    {
      title: "Sınırsız Mesajlaşma",
      description: "Yazılı kanallarda arkadaşlarınızla anlık olarak sohbet edin, dilediğinizce medya paylaşın, ifadenizi emojilerle zenginleştirin.",
      icon: <MessageSquare className="w-8 h-8 text-pink-400" />
    },
    {
      title: "Topluluklar Kurun",
      description: "Kendi dev sunucunuzu oluşturup binlerce kişiyi bir araya getirin. Rolleri, kanalları ve ayrıcalıkları profesyonelce yönetin.",
      icon: <Users className="w-8 h-8 text-green-400" />
    }
  ];

  const currentChannelData = MOCK_CHANNELS[activeChannel];
  const CurrentIcon = currentChannelData.icon;

  return (
    <div className="relative h-full w-full overflow-y-auto bg-[#030712] text-gray-100 scroll-smooth custom-scrollbar selection:bg-indigo-500/30">
      
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-40 mix-blend-overlay"></div>
        <div className="absolute -top-[20%] -left-[10%] w-[50vw] h-[50vw] bg-indigo-600/20 rounded-full blur-[120px] mix-blend-screen animate-glow" style={{ animationDuration: '8s' }} />
        <div className="absolute top-[20%] -right-[10%] w-[40vw] h-[40vw] bg-fuchsia-600/20 rounded-full blur-[120px] mix-blend-screen animate-glow" style={{ animationDuration: '6s', animationDelay: '1s' }} />
        <div className="absolute -bottom-[20%] left-[20%] w-[60vw] h-[50vw] bg-blue-600/15 rounded-full blur-[150px] mix-blend-screen animate-glow" style={{ animationDuration: '10s' }} />
      </div>

      {/* Navbar Segment */}
      <nav className="sticky top-0 z-40 w-full backdrop-blur-2xl bg-[#030712]/60 border-b border-white/5 px-8 py-4 flex items-center justify-between animate-fade-in-down">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 relative overflow-hidden group">
            <div className="absolute inset-0 bg-white/20 group-hover:scale-110 transition-transform duration-500 rounded-xl blur-sm" />
            <Mic className="w-5 h-5 text-white relative z-10" />
          </div>
          <span className="text-2xl font-black tracking-tight text-white bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">VoiceUp</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="px-5 py-2.5 text-sm font-semibold text-gray-300 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-300">
            Giriş Yap
          </Link>
          <Link to="/register" className="px-6 py-2.5 text-sm font-bold bg-white text-indigo-950 hover:bg-gray-200 rounded-xl transition-all duration-300 shadow-xl shadow-white/10 hover:shadow-white/20 hover:-translate-y-0.5 relative overflow-hidden group">
            <span className="relative z-10">Kayıt Ol</span>
          </Link>
        </div>
      </nav>

      <main className="relative z-10 flex flex-col items-center">
        {/* Giriş (Hero Area) */}
        <section className="w-full max-w-7xl mx-auto px-6 pt-32 pb-20 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-indigo-300 mb-10 backdrop-blur-md animate-fade-in-up" style={{ animationDelay: '0.1s', opacity: 0 }}>
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span className="tracking-wide">Hayalindeki İletişim Platformu</span>
          </div>
          
          <h1 className="text-6xl md:text-8xl lg:text-[6rem] font-black tracking-tighter mb-8 text-white leading-[1.1] animate-fade-in-up" style={{ animationDelay: '0.2s', opacity: 0 }}>
            Sınırları Aşan
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-rose-400 bg-clip-text text-transparent inline-block pb-2">Gerçek Bağlantılar</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-400 max-w-3xl mb-12 leading-relaxed animate-fade-in-up font-light" style={{ animationDelay: '0.3s', opacity: 0 }}>
            Sürekli kopan seslere ve sıkıcı arayüzlere veda et. <strong className="text-white font-semibold">VoiceUp</strong> ile oyuncular, profesyoneller ve dev topluluklar için özel tasarlanmış üstün performansı hisset.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center gap-6 animate-fade-in-up" style={{ animationDelay: '0.4s', opacity: 0 }}>
            <Link to="/register" className="group flex items-center justify-center gap-3 px-10 py-5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-lg font-black rounded-2xl transition-all duration-500 shadow-[0_0_40px_rgba(79,70,229,0.3)] hover:shadow-[0_0_60px_rgba(79,70,229,0.5)] hover:scale-105 active:scale-95 w-full sm:w-auto relative overflow-hidden">
              <div className="absolute inset-0 bg-white/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <span className="relative z-10">Maceraya Katıl</span> 
              <ChevronRight className="w-6 h-6 group-hover:translate-x-1.5 transition-transform relative z-10" />
            </Link>
            
            <button onClick={() => {
              setModalData({
                title: "Neden VoiceUp?",
                description: "Hiçbir ücret ödemeden sınırsız mesajlaşma, yüksek kaliteli ses özellikleri ve limitsiz dosya paylaşımı imkanı sunuyoruz. VoiceUp performans odaklı modern teknolojiler(WebRTC & React) kullanılarak üretilmiştir.",
                icon: <Zap className="w-8 h-8 text-yellow-400" />
              });
              setIsModalOpen(true);
            }} className="px-10 py-5 bg-white/5 hover:bg-white/10 text-white text-lg font-bold rounded-2xl transition-all duration-300 border border-white/10 backdrop-blur-md hover:scale-105 active:scale-95 w-full sm:w-auto group">
              Daha Fazla Gör <Mic className="inline-block w-5 h-5 ml-2 text-gray-400 group-hover:text-indigo-400 transition-colors" />
            </button>
          </div>
        </section>

        {/* Uygulama Önizleme (The Cool INTERACTIVE UI Mockup) */}
        <section className="w-full max-w-6xl mx-auto px-6 pb-32 animate-fade-in-up z-20" style={{ animationDelay: '0.6s', opacity: 0 }}>
          <div className="animate-float relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-[2.5rem] blur-2xl opacity-40"></div>
            <div className="relative bg-[#0F1115]/90 backdrop-blur-3xl border border-white/20 rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col h-[550px]">
              
              {/* Fake Window Header */}
              <div className="bg-[#181A20] px-4 py-3 border-b border-white/5 flex items-center gap-2 relative">
                <div className="flex gap-2 group cursor-pointer pl-2">
                  <div className="w-3 h-3 rounded-full bg-[#ff5f56] border border-[#e0443e]"></div>
                  <div className="w-3 h-3 rounded-full bg-[#ffbd2e] border border-[#dea123]"></div>
                  <div className="w-3 h-3 rounded-full bg-[#27c93f] border border-[#1aab29]"></div>
                </div>
                <div className="absolute left-1/2 -translate-x-1/2 text-sm font-bold text-gray-400 flex items-center gap-2 px-4 py-1.5 bg-white/5 rounded-xl border border-white/5 shadow-inner">
                  <CurrentIcon className="w-4 h-4 text-indigo-400" /> {currentChannelData.name} - VoiceUp 
                </div>
              </div>

              {/* Layout Content */}
              <div className="flex flex-1 overflow-hidden">
                {/* Server Sidebar */}
                <div className="w-[72px] bg-[#090A0C] border-r border-white/5 flex flex-col items-center py-4 gap-3">
                  <div className="relative group cursor-pointer">
                    <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-1.5 h-10 bg-white rounded-r-lg transition-all" />
                    <div className="w-12 h-12 rounded-[1rem] bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/30">
                      <Mic className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <div className="w-8 h-[2px] bg-white/10 rounded-full my-1" />
                  <div className="relative group cursor-pointer">
                    <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-1.5 h-0 bg-white rounded-r-lg transition-all group-hover:h-5" />
                    <div className="w-12 h-12 rounded-[1rem] bg-white/5 hover:bg-indigo-500 hover:rounded-2xl transition-all flex items-center justify-center">
                      <div className="w-6 h-6 text-2xl drop-shadow-md">🚀</div>
                    </div>
                  </div>
                  <div className="relative group cursor-pointer">
                    <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-1.5 h-0 bg-white rounded-r-lg transition-all group-hover:h-5" />
                    <div className="w-12 h-12 rounded-[1rem] bg-white/5 hover:bg-teal-500 hover:rounded-2xl transition-all flex items-center justify-center">
                      <div className="w-6 h-6 text-2xl drop-shadow-md">🎮</div>
                    </div>
                  </div>
                </div>

                {/* Channel Sidebar */}
                <div className="w-64 bg-[#12141A] border-r border-white/5 flex flex-col relative z-10 shadow-xl">
                  <div className="p-4 border-b border-white/5 font-black text-white flex justify-between items-center cursor-pointer hover:bg-white/5 transition-colors">
                    <span>VoiceUp TR Hub</span>
                    <ChevronRight className="w-4 h-4 text-gray-400 rotate-90" />
                  </div>
                  <div className="px-3 py-4 flex flex-col gap-[2px] overflow-y-auto custom-scrollbar">
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2 px-3">Metin Kanalları</div>
                    {['genel-sohbet', 'duyurular'].map(chName => {
                      const ch = MOCK_CHANNELS[chName];
                      const isActive = activeChannel === ch.name;
                      const Icon = ch.icon;
                      return (
                        <div 
                          key={ch.name}
                          onClick={() => setActiveChannel(ch.name)}
                          className={`px-3 py-2.5 rounded-xl font-medium flex items-center gap-3 cursor-pointer transition-all duration-200 ${isActive ? 'bg-indigo-500/15 text-white' : 'hover:bg-white/5 text-gray-400 hover:text-gray-200'}`}
                        >
                          <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-400' : 'text-gray-500'}`} /> 
                          {ch.name}
                          {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)]" />}
                        </div>
                      )
                    })}
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mt-4 mb-2 px-3">Ses Kanalları</div>
                    {['Lobi Seçimi', 'Oyuncular Odası'].map(chName => {
                      const ch = MOCK_CHANNELS[chName];
                      const isActive = activeChannel === ch.name;
                      const Icon = ch.icon;
                      return (
                        <div 
                          key={ch.name}
                          onClick={() => setActiveChannel(ch.name)}
                          className={`px-3 py-2.5 rounded-xl font-medium flex items-center gap-3 cursor-pointer transition-all duration-200 ${isActive ? 'bg-indigo-500/15 text-white' : 'hover:bg-white/5 text-gray-400 hover:text-gray-200'}`}
                        >
                          <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-400' : 'text-gray-500'}`} /> 
                          {ch.name}
                          {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)]" />}
                        </div>
                      )
                    })}
                  </div>
                  {/* Fake User Profile Panel */}
                  <div className="mt-auto bg-[#090A0C] p-3 flex items-center gap-3 border-t border-white/5">
                     <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-fuchsia-500 to-orange-500 shrink-0 relative flex items-center justify-center font-bold text-white shadow-lg">
                       M
                       <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-[#090A0C] rounded-full"></div>
                     </div>
                     <div className="flex-1 min-w-0">
                       <div className="text-sm font-bold text-white truncate">Misafir Gözlemci</div>
                       <div className="text-xs text-gray-400 truncate">Sistemi inceliyor...</div>
                     </div>
                     <Settings className="w-5 h-5 text-gray-400 cursor-pointer hover:text-white transition-colors" />
                  </div>
                </div>

                {/* Main Content Area (Text or Voice) */}
                <div className="flex-1 bg-gradient-to-br from-[#1A1D24] to-[#12141A] flex flex-col relative transition-all duration-300">
                  {/* Dynamic Rendering */}
                  {currentChannelData.type === 'text' ? (
                    <>
                      <div className="flex-1 p-6 overflow-y-auto custom-scrollbar flex flex-col gap-6 pt-10">
                        {/* Channel Intro */}
                        <div className="mb-4 animate-fade-in-up" style={{ animationDuration: '0.3s' }}>
                          <div className="w-16 h-16 rounded-full bg-indigo-500/20 flex items-center justify-center mb-4">
                            <Hash className="w-10 h-10 text-indigo-400" />
                          </div>
                          <h2 className="text-3xl font-black text-white mb-2">#{currentChannelData.name} kanalına hoş geldin!</h2>
                          <p className="text-gray-400">Burası {currentChannelData.name} kanalının başlangıcı. Tıpkı gerçek uygulamadaki gibi, seçtiğin kanalın içeriği dinamik olarak yüklenir.</p>
                        </div>
                        <div className="w-full h-[1px] bg-white/5 mb-2" />

                        {currentChannelData.messages.map((msg: any, i: number) => (
                          <div key={i} className="flex gap-4 items-start group hover:bg-white/5 p-2 -mx-2 rounded-xl transition-colors animate-fade-in-up" style={{ animationDuration: '0.4s', animationDelay: `${i * 0.1}s` }}>
                            <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${msg.color} flex-shrink-0 flex items-center justify-center shadow-lg relative`}>
                               {msg.icon ? <msg.icon className="w-5 h-5 text-white" /> : <div className="text-white font-bold text-lg">{msg.user[0]}</div>}
                            </div>
                            <div className="flex-1 min-w-0 pt-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className={`font-bold text-white`}>{msg.user}</span>
                                {msg.isBot && <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded ml-1 uppercase font-bold tracking-wider">Sistem</span>}
                                <span className="text-xs text-gray-500 ml-1">{msg.time}</span>
                              </div>
                              <p className="text-gray-300 mb-2 leading-relaxed">{msg.text}</p>
                              {msg.image && (
                                <div className="mt-3 w-72 h-40 rounded-2xl bg-cover bg-center border border-white/10 shadow-lg cursor-pointer hover:opacity-90 transition-opacity" style={{ backgroundImage: `url(${msg.image})` }} />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      {/* Chat Input */}
                      <div className="p-4 px-6 mb-2 mt-auto relative z-10">
                        <div className="w-full bg-[#2B2F3A] rounded-2xl flex items-center px-4 py-3.5 gap-3 border border-white/5 focus-within:border-indigo-500/50 focus-within:bg-[#343946] transition-all shadow-inner">
                          <ImageIcon className="w-6 h-6 text-gray-400 cursor-pointer hover:text-indigo-400 transition-colors shrink-0" />
                          <input type="text" placeholder={`${currentChannelData.name} kanalına mesaj gönder...`} className="flex-1 bg-transparent border-none outline-none text-gray-200 placeholder-gray-500 font-medium" disabled />
                          <Smile className="w-6 h-6 text-gray-400 cursor-pointer hover:text-yellow-400 transition-colors shrink-0" />
                        </div>
                      </div>
                    </>
                  ) : (
                    /* Voice Channel UI */
                    <div className="flex-1 p-8 flex flex-col animate-fade-in-up" style={{ animationDuration: '0.3s' }}>
                      <div className="flex justify-between items-center mb-10 bg-[#181A20] p-4 rounded-3xl border border-white/5 shadow-lg">
                         <div className="flex items-center gap-4">
                           <div className="p-3 bg-green-500/20 rounded-2xl text-green-400 shadow-inner">
                             <Phone className="w-6 h-6 animate-pulse" />
                           </div>
                           <div>
                             <h2 className="text-2xl font-black text-white">{currentChannelData.name}</h2>
                             <p className="text-green-400 font-bold text-sm">Gecikme: 18ms • Bağlantı Harika</p>
                           </div>
                         </div>
                         <div className="flex gap-2">
                           <button className="px-5 py-2.5 bg-white/10 rounded-xl hover:bg-white/20 transition-all text-white font-bold flex items-center gap-2">
                             <Video className="w-5 h-5" /> Web Kamerasını Aç
                           </button>
                           <button className="px-5 py-2.5 bg-rose-500/20 text-rose-400 rounded-xl hover:bg-rose-500 hover:text-white transition-all font-bold flex items-center gap-2 shadow-sm">
                             <Phone className="w-5 h-5 rotate-[135deg]" /> Kanaldan Ayrıl
                           </button>
                         </div>
                      </div>

                      <div className="flex-1 grid grid-cols-2 lg:grid-cols-3 gap-6">
                        {currentChannelData.users.map((user: any, i: number) => (
                          <div key={i} className={`relative rounded-[2rem] bg-[#242630] border-2 transition-all flex items-center justify-center overflow-hidden group shadow-lg h-48 ${user.speaking ? 'border-green-500 shadow-[0_0_40px_rgba(34,197,94,0.15)] bg-[#1e2722]' : 'border-white/5'}`}>
                             <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                             
                             <div className={`w-24 h-24 rounded-full bg-gradient-to-br ${user.color} flex items-center justify-center text-4xl font-bold text-white shadow-xl absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 ${user.speaking ? 'ring-4 ring-green-500/50 ring-offset-4 ring-offset-[#242630]' : 'ring-2 ring-white/10'}`}>
                               {user.name.substring(0,2)}
                             </div>
                             
                             <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center">
                               <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl text-white font-bold flex items-center gap-2 shadow-md">
                                 {user.name} {user.speaking && <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.8)]" />}
                               </div>
                               <div className="w-8 h-8 rounded-full bg-black/40 flex items-center justify-center text-gray-400">
                                 <Mic className="w-4 h-4" />
                               </div>
                             </div>
                          </div>
                        ))}
                        {/* Placeholder for inviting empty slot */}
                        <div className="relative rounded-[2rem] bg-[#242630]/30 border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all text-gray-500 hover:text-indigo-400 h-48 group">
                           <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-indigo-500/20 transition-colors">
                             <Users className="w-8 h-8" />
                           </div>
                           <span className="font-bold">Arkadaşlarını Davet Et</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Extra Mini-Mockups Section */}
        <section className="w-full max-w-7xl mx-auto px-6 py-20 relative animate-fade-in-up" style={{ animationDelay: '0.8s', opacity: 0 }}>
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-xs font-bold text-purple-400 mb-4 tracking-wider uppercase">
                Tüm Özellikler
              </div>
              <h2 className="text-4xl md:text-5xl font-black mb-4 text-white tracking-tight">Eksiksiz Bir Ekosistem</h2>
              <p className="text-gray-400 text-lg max-w-xl font-light">Klasik araçları geride bırakın. Arkadaşlarınızla iletişim kurarken ihtiyaç duyabileceğiniz her modül özenle tasarlandı.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
            
            {/* Card 1: Direkt Mesajlar & Arama */}
            <div className="bg-gradient-to-br from-[#12141A] to-[#0A0B0E] p-8 rounded-[2.5rem] border border-white/5 shadow-xl hover:border-white/10 hover:shadow-indigo-500/10 transition-all duration-500 group">
              <div className="flex items-center gap-4 mb-8">
                <div className="p-4 rounded-2xl bg-indigo-500/20 border border-indigo-500/20 group-hover:bg-indigo-500 group-hover:text-white transition-colors duration-500">
                  <Search className="w-6 h-6 text-indigo-400 group-hover:text-white" />
                </div>
                <div><h3 className="text-xl font-bold text-white">Hızlı Arkadaşlar Listesi</h3><p className="text-sm text-gray-500 font-medium">Direkt Mesajlar & Aktiviteler</p></div>
              </div>
              <div className="bg-[#1A1D24] p-5 rounded-[1.5rem] border border-white/5 relative overflow-hidden group-hover:scale-[1.02] transition-transform duration-500 shadow-inner">
                <div className="flex items-center gap-4 mb-4 p-3 bg-white/5 rounded-2xl">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-rose-500 to-pink-500 relative shadow-lg">
                    <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-[#242630] rounded-full"></div>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-white leading-tight">Zeynep Yılmaz</h4>
                    <p className="text-xs text-green-400 font-medium mt-1 flex items-center gap-1"><Music className="w-3 h-3"/> Spotify Dinliyor</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center cursor-pointer hover:bg-white/20 transition-colors"><MessageSquare className="w-5 h-5 text-gray-300" /></div>
                </div>
                <div className="flex items-center gap-4 opacity-60 p-3 hover:bg-white/5 rounded-2xl transition-colors cursor-pointer">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-500 to-cyan-500 relative">
                    <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-yellow-500 border-2 border-[#1A1D24] rounded-full"></div>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-white leading-tight">Kaan Arslan</h4>
                    <p className="text-xs text-yellow-500 font-medium mt-1">Dışarıda (Mobilde)</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Ses/Bağlantı Paneli */}
            <div className="bg-gradient-to-br from-[#12141A] to-[#0A0B0E] p-8 rounded-[2.5rem] border border-white/5 shadow-xl hover:border-white/10 hover:shadow-emerald-500/10 transition-all duration-500 group">
              <div className="flex items-center gap-4 mb-8">
                <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/20 group-hover:bg-emerald-500 group-hover:text-white transition-colors duration-500">
                  <Phone className="w-6 h-6 text-emerald-400 group-hover:text-white" />
                </div>
                <div><h3 className="text-xl font-bold text-white">Yüksek Kaliteli Çağrılar</h3><p className="text-sm text-gray-500 font-medium">Ekran Paylaşımı & Video Görüntü</p></div>
              </div>
              <div className="bg-[#1A1D24] rounded-[1.5rem] border border-emerald-500/20 overflow-hidden relative group-hover:scale-[1.02] transition-transform duration-500 shadow-[0_0_20px_rgba(16,185,129,0.1)] flex flex-col">
                <div className="h-32 bg-[url('https://images.unsplash.com/photo-1542382156909-9ad37b6de369?auto=format&fit=crop&w=400&q=80')] bg-cover bg-center relative">
                   <div className="absolute inset-0 bg-emerald-900/40 mix-blend-multiply" />
                   <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg text-xs font-bold text-emerald-400 flex items-center gap-2 uppercase tracking-wide">
                     <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span> Canlı Yayın
                   </div>
                   <div className="absolute bottom-3 right-3 text-white font-bold text-sm drop-shadow-lg">1080p • 60fps</div>
                </div>
                <div className="bg-[#181A20] p-4 flex justify-center gap-4">
                   <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center cursor-pointer hover:bg-white/20 transition-colors"><Mic className="w-5 h-5 text-white" /></div>
                   <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center cursor-pointer hover:bg-white/20 transition-colors"><Video className="w-5 h-5 text-white" /></div>
                   <div className="w-12 h-12 rounded-full bg-rose-500 flex items-center justify-center shadow-lg shadow-rose-500/30 cursor-pointer hover:scale-105 transition-transform"><Phone className="w-5 h-5 text-white rotate-[135deg]" /></div>
                </div>
              </div>
            </div>

            {/* Card 3: Profil Düzenleme */}
            <div className="bg-gradient-to-br from-[#12141A] to-[#0A0B0E] p-8 rounded-[2.5rem] border border-white/5 shadow-xl hover:border-white/10 hover:shadow-fuchsia-500/10 transition-all duration-500 group">
              <div className="flex items-center gap-4 mb-8">
                <div className="p-4 rounded-2xl bg-fuchsia-500/20 border border-fuchsia-500/20 group-hover:bg-fuchsia-500 group-hover:text-white transition-colors duration-500">
                  <Smile className="w-6 h-6 text-fuchsia-400 group-hover:text-white" />
                </div>
                <div><h3 className="text-xl font-bold text-white">Esnek Kullanıcı Profilleri</h3><p className="text-sm text-gray-500 font-medium">Kendinize ait kartvizitinizi oluşturun</p></div>
              </div>
              <div className="bg-[#1A1D24] rounded-[1.5rem] border border-fuchsia-500/20 group-hover:scale-[1.02] transition-transform duration-500 relative overflow-hidden flex shadow-[0_0_20px_rgba(217,70,239,0.1)]">
                <div className="w-1/3 bg-gradient-to-b from-fuchsia-600 to-indigo-600 relative overflow-hidden">
                   <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
                   <div className="absolute -right-10 top-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-[#1A1D24] border-[6px] border-[#1A1D24] flex items-center justify-center p-0.5">
                     <div className="w-full h-full rounded-full bg-gradient-to-tr from-yellow-400 to-rose-400 flex items-center justify-center text-xl font-black text-white shadow-inner">C</div>
                   </div>
                </div>
                <div className="w-2/3 p-6 pl-12 flex flex-col justify-center">
                   <div className="flex gap-2 mb-2">
                     <span className="px-3 py-1 bg-fuchsia-500/20 text-fuchsia-400 rounded-lg text-[10px] font-black tracking-widest uppercase">Premium Üye</span>
                   </div>
                   <h4 className="font-bold text-white text-xl">Caner Y.</h4>
                   <p className="text-sm text-gray-400 mt-1 mb-4">Tasarım bizim işimiz, arayüz bizim kalemiz.</p>
                   <div className="flex gap-2">
                     <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center"><Gamepad2Icon className="w-4 h-4 text-indigo-400"/></div>
                     <div className="w-8 h-8 rounded-lg bg-rose-500/20 flex items-center justify-center"><HeartIcon className="w-4 h-4 text-rose-400"/></div>
                   </div>
                </div>
              </div>
            </div>

            {/* Card 4: Topluluk Ayarları */}
            <div className="bg-gradient-to-br from-[#12141A] to-[#0A0B0E] p-8 rounded-[2.5rem] border border-white/5 shadow-xl hover:border-white/10 hover:shadow-yellow-500/10 transition-all duration-500 group">
              <div className="flex items-center gap-4 mb-8">
                <div className="p-4 rounded-2xl bg-yellow-500/20 border border-yellow-500/20 group-hover:bg-yellow-500 group-hover:text-white transition-colors duration-500">
                  <Settings className="w-6 h-6 text-yellow-400 group-hover:text-white" />
                </div>
                <div><h3 className="text-xl font-bold text-white">Gelişmiş Sunucu Yönetimi</h3><p className="text-sm text-gray-500 font-medium">Roller, Odalar, İzinler ve Üyeler</p></div>
              </div>
              <div className="bg-[#1A1D24] p-6 rounded-[1.5rem] border border-yellow-500/20 group-hover:scale-[1.02] transition-transform duration-500 flex flex-col gap-3 relative overflow-hidden shadow-[0_0_20px_rgba(234,179,8,0.1)]">
                 <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/10 transition-all cursor-pointer">
                   <div className="flex items-center gap-4"><Shield className="w-6 h-6 text-indigo-400"/><span className="text-white font-bold">Sunucu Rolleri</span></div>
                   <ChevronRight className="w-5 h-5 text-gray-400" />
                 </div>
                 <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/10 transition-all cursor-pointer mt-1">
                   <div className="flex items-center gap-4"><Users className="w-6 h-6 text-emerald-400"/><span className="text-white font-bold">Üye Yönetimi</span></div>
                   <div className="text-xs bg-indigo-600 border border-indigo-500 shadow-lg text-white px-3 py-1.5 rounded-xl font-black tracking-wide">+2.4K Üye</div>
                 </div>
              </div>
            </div>
            
          </div>
        </section>

        {/* Gelişme (Features Grid) */}
        <section className="w-full max-w-7xl mx-auto px-6 py-20 relative animate-fade-in-up" style={{ animationDelay: '0.9s', opacity: 0 }}>
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-6xl font-black mb-6 text-white tracking-tight">Kusursuz Altyapı.</h2>
            <p className="text-gray-400 text-xl max-w-2xl mx-auto font-light">Siz sadece konuşmaya odaklanın. Güvenli, hızlı ve şifrelenmiş VoiceUp motoru arkanızda.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <div 
                key={idx} 
                className="group relative p-1 rounded-[2.5rem] bg-indigo-950/20 border border-indigo-500/10 hover:bg-indigo-900/40 transition-all duration-500 overflow-hidden backdrop-blur-md"
              >
                <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-0" />
                <div className="relative h-full p-10 z-10 flex flex-col">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-400/20 flex items-center justify-center mb-8 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-500 shadow-inner group-hover:bg-indigo-500 group-hover:border-indigo-400">
                    <div className="group-hover:text-white transition-colors">{feature.icon}</div>
                  </div>
                  <h3 className="text-2xl font-black mb-4 text-white group-hover:text-indigo-300 transition-colors">{feature.title}</h3>
                  <p className="text-gray-400 text-lg leading-relaxed group-hover:text-gray-300 transition-colors font-light">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Sonuç (CTA Final) */}
        <section className="w-full max-w-6xl mx-auto px-6 mt-10 mb-24 z-10 animate-fade-in-up" style={{ animationDelay: '1s', opacity: 0 }}>
          <div className="relative rounded-[3.5rem] overflow-hidden border border-white/10 shadow-[0_0_100px_rgba(79,70,229,0.15)] group">
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-900 via-[#100c28] to-[#1a0a25] opacity-90 group-hover:scale-105 transition-transform duration-1000" />
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay" />
            <div className="relative z-10 p-16 md:p-32 flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-3xl bg-white/5 flex items-center justify-center mb-10 backdrop-blur-3xl border border-white/10 shadow-2xl animate-pulse">
                <Mic className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-5xl md:text-7xl font-black text-white mb-6 tracking-tight leading-tight">Yolculuğa Başlamaya<br />Hazır Mısın?</h2>
              <p className="text-gray-400 text-xl md:text-2xl max-w-3xl mb-12 font-light">Yepyeni insanlarla tanış, kendi krallığını kur. VoiceUp yepyeni dijital evin senin için tasarlandı.</p>
              <Link to="/register" className="px-14 py-6 bg-white text-indigo-950 text-2xl font-black rounded-[2.5rem] shadow-[0_0_50px_rgba(255,255,255,0.3)] hover:scale-105 active:scale-95 transition-all duration-300 flex items-center gap-4 group/btn hover:bg-gray-100">
                Şimdi Kayıt Ol <Users className="w-8 h-8 group-hover/btn:translate-x-1.5 transition-transform text-indigo-600" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-white/10 bg-[#030712]/90 backdrop-blur-xl py-12 z-10 relative">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between text-gray-500 text-sm">
          <div className="flex items-center gap-3 mb-6 md:mb-0">
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
              <Mic className="w-5 h-5 text-gray-400" />
            </div>
            <div>
              <span className="font-black text-gray-300 text-lg block tracking-wide">VoiceUp</span>
              <span className="text-xs font-medium">© {new Date().getFullYear()} Tüm Hakları Saklıdır.</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-8 font-bold justify-center">
            <a href="#" className="hover:text-white transition-colors">Hakkımızda</a>
            <a href="#" className="hover:text-white transition-colors">Kullanım Koşulları</a>
            <a href="#" className="hover:text-white transition-colors">Gizlilik Politikası</a>
            <a href="#" className="hover:text-white transition-colors">Destek Ekibi</a>
          </div>
        </div>
      </footer>

      {/* Glassmorphism Interaktif Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 animate-fade-in-up" style={{ animationDuration: '0.3s' }}>
          <div 
            className="absolute inset-0 bg-black/80 backdrop-blur-2xl transition-opacity"
            onClick={() => setIsModalOpen(false)}
          />
          
          <div className="relative w-full max-w-xl transform border border-white/10 bg-[#0A0B0E]/90 backdrop-blur-3xl rounded-[3rem] shadow-[0_0_100px_rgba(79,70,229,0.2)] p-10 flex flex-col z-10">
            <button 
              onClick={() => setIsModalOpen(false)}
              aria-label="Kapat"
              className="absolute top-8 right-8 p-3 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors hover:rotate-90 duration-300"
            >
              <X className="w-6 h-6" />
            </button>
            
            <div className="w-24 h-24 rounded-[2rem] bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-8 shadow-inner mx-auto">
              {modalData.icon || <Shield className="w-12 h-12 text-indigo-400" />}
            </div>
            
            <h3 className="text-4xl font-black text-white mb-6 text-center tracking-tight">{modalData.title}</h3>
            <p className="text-gray-400 text-xl leading-relaxed mb-10 text-center font-light">
              {modalData.description} 
            </p>
            
            <div className="flex gap-5">
              <Link to="/register" className="flex-1 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white text-center text-lg font-black rounded-2xl transition-all shadow-lg shadow-indigo-600/30 hover:-translate-y-1">
                Aramıza Katıl
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const Gamepad2Icon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="6" y1="12" x2="10" y2="12"></line><line x1="8" y1="10" x2="8" y2="14"></line><line x1="15" y1="13" x2="15.01" y2="13"></line><line x1="18" y1="11" x2="18.01" y2="11"></line><rect x="2" y="6" width="20" height="12" rx="2"></rect></svg>
);
const HeartIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path></svg>
);
