import { Minus, Square, X } from 'lucide-react';
import { getCurrentWindow } from '@tauri-apps/api/window';

export default function TitleBar() {
  const isTauri = typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__;
  
  if (!isTauri) return <div className="h-8 bg-[#1e1f22] w-full border-b border-white/5" />;

  const appWindow = getCurrentWindow();

  return (
    <div 
      className="h-8 bg-[#1e1f22] flex justify-between items-center select-none z-[1000] border-b border-white/5 shrink-0"
    >
      {/* Drag Region */}
      <div 
        data-tauri-drag-region 
        className="flex-1 h-full flex items-center px-4"
        onDoubleClick={() => appWindow.toggleMaximize()}
      >
        <span className="text-[10px] font-black tracking-[4px] text-[#949BA4] uppercase italic tracking-tighter opacity-40 pointer-events-none">VOICEUP</span>
      </div>

      {/* Window Controls */}
      <div className="flex h-full shrink-0">
        <div 
          onClick={(e) => { e.stopPropagation(); appWindow.minimize(); }} 
          className="w-12 h-full flex items-center justify-center hover:bg-white/5 text-[#949BA4] hover:text-white cursor-pointer transition-all duration-200"
        >
          <Minus size={14} />
        </div>
        <div 
          onClick={(e) => { e.stopPropagation(); appWindow.toggleMaximize(); }} 
          className="w-12 h-full flex items-center justify-center hover:bg-white/5 text-[#949BA4] hover:text-white cursor-pointer transition-all duration-200"
        >
          <Square size={12} />
        </div>
        <div 
          onClick={(e) => { e.stopPropagation(); appWindow.close(); }} 
          className="w-12 h-full flex items-center justify-center hover:bg-[#DA373C] text-[#949BA4] hover:text-white cursor-pointer transition-all duration-200"
        >
          <X size={16} />
        </div>
      </div>
    </div>
  );
}
