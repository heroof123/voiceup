import { Crown } from 'lucide-react';

const ROLE_CONFIG: Record<string, { color: string; label: string }> = {
  ADMIN: { color: '#ED4245', label: 'Yöneticiler' },
  MODERATOR: { color: '#5865F2', label: 'Moderatörler' },
  VIP: { color: '#FEE75C', label: 'VIP Üyeler' },
  GUEST: { color: '#949BA4', label: 'Çevrimiçi' },
};

export default function MembersSidebar({ members, onMemberClick }: { members: any[], onMemberClick: (id: string) => void }) {
  if (!members || members.length === 0) return null;

  const getAvatarUrl = (img?: string | null, name?: string) => {
    if (img) return `http://localhost:3001${img}`;
    return `https://ui-avatars.com/api/?name=${name || 'User'}&background=random`;
  };

  const groupedRoles = ['ADMIN', 'MODERATOR', 'VIP', 'GUEST'];
  const roleGroups: Record<string, any[]> = { ADMIN: [], MODERATOR: [], VIP: [], GUEST: [] };
  const offline: any[] = [];
  
  members.forEach(m => {
    const role = groupedRoles.includes(m.role) ? m.role : 'GUEST';
    if (m.profile?.status === 'offline') {
      offline.push({ ...m, role });
    } else {
      roleGroups[role].push({ ...m, role });
    }
  });

  const MemberItem = ({ m }: { m: any }) => {
    const roleColor = ROLE_CONFIG[m.role as string]?.color || '#949BA4';
    return (
      <div onClick={() => onMemberClick(m.profile?.id)} className="flex items-center gap-3 p-1.5 rounded hover:bg-[#35373C] cursor-pointer group transition">
        <div className="relative">
          <img src={getAvatarUrl(m.profile?.imageUrl, m.profile?.username)} alt="" className="w-8 h-8 rounded-full object-cover bg-[#111214]" />
          <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-[#2B2D31] group-hover:border-[#35373C] ${m.profile?.status === 'online' ? 'bg-[#23A559]' : m.profile?.status === 'idle' ? 'bg-[#F0B232]' : 'bg-[#80848E]'}`} />
        </div>
        <div className="flex flex-col flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
             <span className="font-bold truncate" style={{ color: roleColor }}>
               {m.profile?.displayName || m.profile?.username}
             </span>
             {m.role === 'ADMIN' && <Crown size={12} className="text-yellow-400 shrink-0 drop-shadow-md" />}
          </div>
          {m.profile?.customStatus && <span className="text-[11px] text-[#949BA4] truncate">{m.profile.customStatus}</span>}
        </div>
      </div>
    );
  };

  return (
    <div className="w-60 bg-[#2B2D31] flex flex-col shrink-0 border-l border-[#1E1F22]">
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {groupedRoles.map(roleKey => {
          const groupMembers = roleGroups[roleKey];
          if (groupMembers.length === 0) return null;
          return (
            <div key={roleKey}>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#949BA4] mb-2">{ROLE_CONFIG[roleKey].label} — {groupMembers.length}</h3>
              <div className="space-y-0.5">
                {groupMembers.map(m => <MemberItem key={m.id} m={m} />)}
              </div>
            </div>
          );
        })}

        {offline.length > 0 && (
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#949BA4] mb-2">Çevrimdışı — {offline.length}</h3>
            <div className="space-y-0.5 opacity-50 hover:opacity-100 transition-opacity">
              {offline.map(m => <MemberItem key={m.id} m={m} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
