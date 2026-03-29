import { useState, useRef, useEffect } from 'react';
import { Pencil, Trash2, SmilePlus, Check, X, Download, FileText, FileArchive, FileCode, File } from 'lucide-react';
import { Message, Reaction } from '../store/useChatStore';
import LinkPreview from './LinkPreview';

// Simple markdown renderer: **bold**, *italic*, `code`, ```code block```, [link](url), > quote, - list, ~~strike~~
function renderMarkdown(text: string) {
  const parts: React.ReactNode[] = [];
  
  // 1. Split by code blocks
  const codeBlockRegex = /```([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(...processBlockElements(text.slice(lastIndex, match.index)));
    }
    parts.push(
      <pre key={`code-${match.index}`} className="bg-[#1E1F22] rounded-lg p-3 my-2 text-xs font-mono overflow-x-auto text-[#E3E5E8] border border-white/5 shadow-inner leading-relaxed">
        <code className="block">{match[1].trim()}</code>
      </pre>
    );
    lastIndex = match.index + match[0].length;
  }
  
  if (lastIndex < text.length) {
    parts.push(...processBlockElements(text.slice(lastIndex)));
  }
  
  return parts;
}

function processBlockElements(text: string): React.ReactNode[] {
  const lines = text.split('\n');
  const result: React.ReactNode[] = [];
  let key = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Blockquote
    if (line.startsWith('> ')) {
      result.push(
        <blockquote key={`bq-${key++}`} className="border-l-4 border-[#4E5058] pl-3 my-1 text-[#B5BAC1] italic italic-font">
          {renderInline(line.slice(2))}
        </blockquote>
      );
    } 
    // Unordered List
    else if (line.startsWith('- ') || line.startsWith('* ')) {
      result.push(
        <div key={`li-${key++}`} className="flex gap-2 ml-2 my-0.5 items-start">
          <span className="text-[#949BA4] mt-1">•</span>
          <span className="flex-1">{renderInline(line.slice(2))}</span>
        </div>
      );
    }
    // Empty line (paragraph break)
    else if (line.trim() === '') {
      result.push(<div key={`br-${key++}`} className="h-1" />);
    }
    // Normal text
    else {
      result.push(<span key={`text-${key++}`}>{renderInline(line)}{i < lines.length - 1 ? <br /> : null}</span>);
    }
  }
  
  return result;
}

function renderInline(text: string): React.ReactNode[] {
  // Regex for: mentions @User, links [text](url), bold **text**, italic *text*, strike ~~text~~, inline code `text`
  const regex = /(@[a-zA-Z0-9_çğıöşüÇĞİÖŞÜ.]+|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|~~[^~]+~~|\[([^\]]+)\]\(([^)]+)\))/g;
  const parts: React.ReactNode[] = [];
  let last = 0;
  let m;
  let key = 0;

  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    
    const fullMatch = m[0];
    
    if (fullMatch.startsWith('@')) {
      parts.push(<span key={`m-${key++}`} className="bg-[#5865F2]/20 text-[#00A8FC] hover:bg-[#5865F2] hover:text-white px-1 py-0.5 rounded cursor-pointer transition-colors font-bold tracking-wide">{fullMatch}</span>);
    } else if (fullMatch.startsWith('`')) {
      parts.push(<code key={`ic-${key++}`} className="bg-[#1E1F22] px-1.5 py-0.5 rounded text-[13px] font-mono text-[#E06C75] border border-white/5">{fullMatch.slice(1, -1)}</code>);
    } else if (fullMatch.startsWith('**')) {
      parts.push(<strong key={`b-${key++}`} className="font-bold text-white">{fullMatch.slice(2, -2)}</strong>);
    } else if (fullMatch.startsWith('~~')) {
      parts.push(<span key={`s-${key++}`} className="line-through text-[#949BA4]">{fullMatch.slice(2, -2)}</span>);
    } else if (fullMatch.startsWith('*')) {
      parts.push(<em key={`i-${key++}`} className="italic text-[#DBDEE1] text-opacity-90">{fullMatch.slice(1, -1)}</em>);
    } else if (fullMatch.startsWith('[')) {
      // 2 is text, 3 is url
      const linkText = m[2];
      const linkUrl = m[3];
      parts.push(
        <a key={`l-${key++}`} href={linkUrl} target="_blank" rel="noopener noreferrer" className="text-[#00A8FC] hover:underline break-all group relative">
          {linkText}
        </a>
      );
    }
    
    last = m.index + fullMatch.length;
  }
  
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

const QUICK_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🔥'];

interface MessageItemProps {
  message: Message;
  currentUserId: string;
  onEdit: (messageId: string, newContent: string) => void;
  onDelete: (messageId: string) => void;
  onReaction: (messageId: string, emoji: string) => void;
  getAvatarUrl: (img?: string | null, name?: string) => string;
  onImageClick?: (url: string) => void;
  openFullEmojiPicker?: (messageId: string) => void;
}

export default function MessageItem({ message, currentUserId, onEdit, onDelete, onReaction, getAvatarUrl, onImageClick, openFullEmojiPicker }: MessageItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const editRef = useRef<HTMLTextAreaElement>(null);
  const emojiRef = useRef<HTMLDivElement>(null);

  const isOwn = message.member.profile.id === currentUserId;

  useEffect(() => {
    if (isEditing && editRef.current) {
      editRef.current.focus();
      editRef.current.setSelectionRange(editContent.length, editContent.length);
    }
  }, [isEditing]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (emojiRef.current && !emojiRef.current.contains(e.target as Node)) {
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleEditSubmit = () => {
    if (editContent.trim() && editContent !== message.content) {
      onEdit(message.id, editContent.trim());
    }
    setIsEditing(false);
  };

  const handleEditKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleEditSubmit(); }
    if (e.key === 'Escape') { setIsEditing(false); setEditContent(message.content); }
  };

  // Group reactions by emoji
  const reactionGroups = (message.reactions || []).reduce<Record<string, Reaction[]>>((acc, r) => {
    if (!acc[r.emoji]) acc[r.emoji] = [];
    acc[r.emoji].push(r);
    return acc;
  }, {});

  return (
    <div
      className="group relative flex items-start gap-3 px-4 py-1 hover:bg-white/[0.02] rounded transition-colors"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => { setShowActions(false); setShowEmojiPicker(false); }}
    >
      <img
        src={getAvatarUrl(message.member.profile.imageUrl, message.member.profile.username)}
        alt={message.member.profile.username}
        className="w-9 h-9 rounded-full object-cover bg-[#111214] shrink-0 mt-0.5"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="font-semibold text-white text-sm">{message.member.profile.username}</span>
          <span className="text-[10px] text-[#949BA4]">
            {new Date(message.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
          </span>
          {message.edited && <span className="text-[10px] text-[#949BA4] italic">(düzenlendi)</span>}
        </div>

        {isEditing ? (
          <div className="mt-1">
            <textarea
              ref={editRef}
              value={editContent}
              onChange={e => setEditContent(e.target.value)}
              onKeyDown={handleEditKeyDown}
              className="w-full bg-[#383A40] text-white text-sm rounded px-3 py-2 outline-none resize-none focus:ring-1 focus:ring-[#5865F2]"
              rows={2}
            />
            <div className="flex gap-2 mt-1 text-xs text-[#949BA4]">
              <button onClick={handleEditSubmit} className="flex items-center gap-1 text-[#23A559] hover:text-green-400"><Check size={12} /> Kaydet</button>
              <button onClick={() => { setIsEditing(false); setEditContent(message.content); }} className="flex items-center gap-1 hover:text-white"><X size={12} /> İptal</button>
            </div>
          </div>
        ) : (
          <div className="text-[#DBDEE1] text-sm leading-relaxed break-words">
            {renderMarkdown(message.content)}
            {message.edited && (
              <span 
                className="text-[10px] text-[#949BA4] ml-1 cursor-help hover:underline relative group/edited"
                title={message.revisions?.map(r => `[${new Date(r.createdAt).toLocaleTimeString()}] ${r.content}`).join('\n') || 'Geçmiş mevcut değil'}
              >
                (düzenlendi)
                {message.revisions && message.revisions.length > 0 && (
                  <div className="absolute left-0 bottom-full mb-2 hidden group-hover/edited:block bg-[#111214] border border-white/10 p-2 rounded-lg shadow-2xl z-[60] min-w-[200px] max-w-[300px]">
                    <div className="text-[10px] font-black text-[#5865F2] uppercase tracking-widest mb-2 border-b border-white/5 pb-1">Düzenleme Geçmişi</div>
                    <div className="space-y-2 max-h-[150px] overflow-y-auto pr-2">
                       {message.revisions.map((rev) => (
                         <div key={rev.id} className="flex flex-col gap-0.5 border-l-2 border-[#5865F2]/30 pl-2">
                            <span className="text-[9px] text-[#949BA4] font-bold">{new Date(rev.createdAt).toLocaleString()}</span>
                            <span className="text-xs text-[#DBDEE1] italic">"{rev.content}"</span>
                         </div>
                       ))}
                    </div>
                  </div>
                )}
              </span>
            )}
            
            {message.fileUrl && (
              <div className="mt-2 group/media relative max-w-[400px] rounded-lg overflow-hidden border border-white/5 shadow-lg bg-[#2B2D31]">
                {message.fileUrl.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                  <img 
                    src={`http://localhost:3001${message.fileUrl}`} 
                    alt="Uploaded" 
                    className="max-h-[300px] w-auto h-full object-contain cursor-zoom-in hover:brightness-110 transition" 
                    onClick={() => onImageClick?.(`http://localhost:3001${message.fileUrl}`)} 
                  />
                ) : (
                  <div className="p-3 flex items-center gap-3">
                    <div className="p-2.5 bg-[#1E1F22] rounded-xl text-[#5865F2] border border-white/5 shadow-inner">
                       {message.fileUrl.match(/\.(pdf)$/i) ? <FileText size={24} /> :
                        message.fileUrl.match(/\.(zip|rar|7z)$/i) ? <FileArchive size={24} /> :
                        message.fileUrl.match(/\.(js|ts|tsx|html|css|json)$/i) ? <FileCode size={24} /> :
                        <File size={24} />}
                    </div>
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="text-sm font-bold text-white truncate group-hover/media:text-[#5865F2] transition-colors">{message.fileUrl.split('/').pop()}</span>
                      <div className="flex items-center gap-3 mt-1">
                         <a href={`http://localhost:3001${message.fileUrl}`} target="_blank" rel="noreferrer" className="text-[10px] font-black uppercase tracking-widest text-[#B5BAC1] hover:text-[#00A8FC] transition-colors flex items-center gap-1">
                            <Download size={12} /> İndir
                         </a>
                         <span className="text-[10px] text-[#949BA4] opacity-40">STORAGE • VERIFIED</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Link Previews */}
            {(() => {
               const urlRegex = /(https?:\/\/[^\s]+)/g;
               const matches = message.content.match(urlRegex);
               if (!matches || message.fileUrl) return null; // Don't show preview if there is a file (to avoid clutter)
               return <LinkPreview url={matches[0]} />;
            })()}
          </div>
        )}

        {/* Reactions */}
        {Object.keys(reactionGroups).length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {Object.entries(reactionGroups).map(([emoji, users]) => {
              const reacted = users.some(r => r.userId === currentUserId);
              const userList = users.map(u => u.user?.username || 'Bilinmeyen').join(', ');
              
              return (
                <button
                  key={emoji}
                  onClick={() => onReaction(message.id, emoji)}
                  className={`group/reaction flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs border transition-all duration-200 active:scale-90 ${
                    reacted
                      ? 'bg-[#5865F2]/20 border-[#5865F2] text-white'
                      : 'bg-[#2B2D31] border-[#383A40] text-[#B5BAC1] hover:border-[#5865F2] hover:bg-[#383A40]'
                  }`}
                  title={userList}
                >
                  <span className="text-sm">{emoji}</span> 
                  <span className={`font-bold ${reacted ? 'text-[#DBDEE1]' : 'text-[#949BA4]'}`}>{users.length}</span>
                  
                  {/* Custom Tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black text-[10px] text-white rounded opacity-0 group-hover/reaction:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                    <span className="font-bold">{emoji}</span> {userList} reaksiyon verdi
                  </div>
                </button>
              );
            })}
            
            <button 
              onClick={() => openFullEmojiPicker?.(message.id)} 
              className="flex items-center justify-center w-8 h-6 rounded-md bg-[#2B2D31] border border-[#383A40] text-[#B5BAC1] hover:text-white hover:border-[#5865F2] transition-colors"
              title="Reaksiyon Ekle"
            >
              <SmilePlus size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Action buttons */}
      {showActions && !isEditing && (
        <div className="absolute right-4 top-0 -translate-y-1/2 flex items-center gap-1 bg-[#2B2D31] border border-[#383A40] rounded-lg shadow-lg px-1 py-0.5 z-10">
          <div className="relative" ref={emojiRef}>
            <button
              onClick={() => setShowEmojiPicker(p => !p)}
              className="p-1.5 rounded hover:bg-[#383A40] text-[#949BA4] hover:text-white transition-colors"
              title="Reaksiyon ekle"
            >
              <SmilePlus size={15} />
            </button>
            {showEmojiPicker && (
              <div className="absolute right-0 top-8 bg-[#1E1F22] border border-[#383A40] rounded-lg p-2 flex gap-1 shadow-xl z-20">
                {QUICK_EMOJIS.map(e => (
                  <button
                    key={e}
                    aria-label={`Emoji ${e}`}
                    title={e}
                    onClick={() => { onReaction(message.id, e); setShowEmojiPicker(false); }}
                    className="text-lg hover:scale-125 transition-transform p-0.5"
                  >
                    {e}
                  </button>
                ))}
              </div>
            )}
          </div>
          {isOwn && (
            <>
              <button
                onClick={() => { setIsEditing(true); setEditContent(message.content); }}
                className="p-1.5 rounded hover:bg-[#383A40] text-[#949BA4] hover:text-white transition-colors"
                title="Düzenle"
              >
                <Pencil size={15} />
              </button>
              <button
                onClick={() => onDelete(message.id)}
                className="p-1.5 rounded hover:bg-[#DA373C]/20 text-[#949BA4] hover:text-[#DA373C] transition-colors"
                title="Sil"
              >
                <Trash2 size={15} />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
