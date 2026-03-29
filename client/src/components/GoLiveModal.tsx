import { useState } from 'react';
import { Monitor, X, Play, ShieldCheck, Zap } from 'lucide-react';

interface GoLiveModalProps {
  onClose: () => void;
  onStart: (quality: string, fps: number) => void;
}

export default function GoLiveModal({ onClose, onStart }: GoLiveModalProps) {
  const [quality, setQuality] = useState('720p');
  const [fps, setFps] = useState(30);

  const qualities = [
    { id: '480p', label: '480p', desc: 'Düşük Bant Genişliği', detail: '852x480' },
    { id: '720p', label: '720p', desc: 'Standart HD', detail: '1280x720' },
    { id: '1080p', label: '1080p', desc: 'Full HD', detail: '1920x1080', nitro: true },
    { id: '1440p', label: 'Source', desc: 'Kaynak Çözünürlük', detail: 'Native', nitro: true }
  ];

  const fpsOptions = [15, 30, 60];

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[200] backdrop-blur-md transition-all animate-in fade-in duration-300">
      <div className="bg-[#313338] w-full max-w-[480px] rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in duration-300">
        <div className="p-6 pb-2 flex justify-between items-center">
           <div className="flex items-center gap-3">
              <div className="p-2 bg-[#5865F2] rounded-lg text-white shadow-lg shadow-[#5865F2]/20 text-xl font-black italic">!</div>
              <h2 className="text-xl font-extrabold text-white tracking-tight uppercase">Ekranını Paylaş (Go Live)</h2>
           </div>
           <button onClick={onClose} className="text-[#B5BAC1] hover:text-white transition p-1 hover:bg-white/10 rounded-full"><X size={20} /></button>
        </div>

        <div className="p-6 flex flex-col gap-6">
           <div className="bg-[#1E1F22] p-4 rounded-xl border border-white/5 flex items-center gap-4">
              <div className="w-16 h-12 bg-[#2B2D31] rounded-md flex items-center justify-center text-[#5865F2]">
                 <Monitor size={32} />
              </div>
              <div className="flex flex-col">
                 <span className="text-white font-bold text-sm">Uygulama veya Ekran Seç</span>
                 <span className="text-[#949BA4] text-xs">Tüm ekranını veya belirli bir pencereyi paylaş.</span>
              </div>
           </div>

           <div className="space-y-4">
              <div className="flex items-center justify-between">
                 <label className="text-xs font-black text-[#949BA4] uppercase tracking-widest">Yayın Kalitesi</label>
                 <div className="flex items-center gap-1.5 text-[#23A559] text-[10px] font-black uppercase">
                    <ShieldCheck size={12} /> Donanım Hızlandırma Aktif
                 </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                 {qualities.map(q => (
                    <button 
                      key={q.id}
                      onClick={() => setQuality(q.id)}
                      className={`p-3 rounded-xl border-2 text-left transition-all ${quality === q.id ? 'border-[#5865F2] bg-[#5865F2]/10' : 'border-[#1E1F22] bg-[#2B2D31] hover:bg-[#383A40]'}`}
                    >
                       <div className="flex items-center justify-between mb-1">
                          <span className={`font-bold text-sm ${quality === q.id ? 'text-white' : 'text-[#DBDEE1]'}`}>{q.label}</span>
                          {q.nitro && <Zap size={10} className="text-[#F47FFF] fill-[#F47FFF]" />}
                       </div>
                       <div className="text-[10px] text-[#949BA4] font-medium leading-none">{q.desc}</div>
                    </button>
                 ))}
              </div>
           </div>

           <div className="space-y-4">
              <label className="text-xs font-black text-[#949BA4] uppercase tracking-widest">Kare Hızı (FPS)</label>
              <div className="bg-[#1E1F22] p-1 rounded-xl flex">
                 {fpsOptions.map(f => (
                    <button 
                      key={f}
                      onClick={() => setFps(f)}
                      className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${fps === f ? 'bg-[#313338] text-white shadow-xl border border-white/5' : 'text-[#949BA4] hover:text-[#DBDEE1]'}`}
                    >
                       {f} FPS
                    </button>
                 ))}
              </div>
           </div>
        </div>

        <div className="bg-[#2B2D31] p-4 flex gap-4 mt-2">
           <button onClick={onClose} className="px-6 py-2.5 text-white font-bold text-sm hover:underline transition">İptal</button>
           <button 
             onClick={() => onStart(quality, fps)}
             className="flex-1 bg-[#5865F2] hover:bg-[#4752C4] text-white font-black py-2.5 rounded-xl transition-all shadow-xl shadow-[#5865F2]/20 flex items-center justify-center gap-2 group"
           >
              <Play size={18} className="fill-current group-hover:scale-125 transition-transform" />
              YAYINI BAŞLAT
           </button>
        </div>
      </div>
    </div>
  );
}
