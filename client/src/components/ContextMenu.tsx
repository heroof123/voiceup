import { useEffect, useRef, Fragment, ReactNode } from 'react';

interface ContextMenuAction {
  label: string;
  icon: ReactNode;
  onClick: () => void;
  danger?: boolean;
}

interface ContextMenuProps {
  x: number;
  y: number;
  actions: ContextMenuAction[];
  onClose: () => void;
}

export default function ContextMenu({ x, y, actions, onClose }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    // Escape to close
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  // Prevent menu from going off-screen
  const adjustedX = Math.min(x, window.innerWidth - 220); // 220 is approx max-width
  const adjustedY = Math.min(y, window.innerHeight - (actions.length * 40 + 20));

  return (
    <div 
      ref={menuRef}
      className="fixed z-50 bg-[#111214] border border-[#1E1F22] shadow-2xl rounded-md py-1.5 min-w-[180px] animate-in fade-in duration-100"
      style={{ top: adjustedY, left: adjustedX }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {actions.map((action, idx) => (
        <Fragment key={idx}>
          <button
            onClick={() => {
              action.onClick();
              onClose();
            }}
            className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium transition-colors cursor-pointer group hover:bg-[#5865F2] hover:text-white ${
              action.danger ? 'text-[#DA373C] hover:bg-[#DA373C]' : 'text-[#B5BAC1]'
            }`}
          >
            <span>{action.label}</span>
            <span className={`opacity-80 group-hover:opacity-100 ${action.danger ? 'text-[#DA373C] group-hover:text-white' : 'text-[#B5BAC1] group-hover:text-white'}`}>
              {action.icon}
            </span>
          </button>
        </Fragment>
      ))}
    </div>
  );
}
