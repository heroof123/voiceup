import { useState, useEffect } from 'react';
import axios from 'axios';
import { ExternalLink, Globe } from 'lucide-react';

interface Metadata {
  title?: string;
  description?: string;
  image?: string;
  siteName?: string;
  url: string;
}

export default function LinkPreview({ url }: { url: string }) {
  const [metadata, setMetadata] = useState<Metadata | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`http://localhost:3001/api/utils/metadata?url=${encodeURIComponent(url)}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMetadata(res.data);
      } catch (err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    if (url) fetchMetadata();
  }, [url]);

  if (loading || error || !metadata) return null;

  return (
    <div className="mt-2 group/embed relative max-w-[430px] rounded-lg overflow-hidden border-l-4 border-[#1E1F22] bg-[#2B2D31] shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-0.5">
       <div className="absolute inset-0 bg-gradient-to-r from-white/[0.02] to-transparent pointer-events-none" />
       
       <div className="p-4 flex flex-col gap-2 relative z-10">
          {metadata.siteName && (
             <div className="flex items-center gap-1.5 opacity-60">
                <Globe size={12} className="text-[#B5BAC1]" />
                <span className="text-[10px] font-black uppercase tracking-[0.1em] text-[#F2F3F5] truncate">{metadata.siteName}</span>
             </div>
          )}
          
          <a href={metadata.url} target="_blank" rel="noopener noreferrer" className="text-[#00A8FC] font-extrabold text-sm hover:underline flex items-start gap-2 group-hover/embed:text-[#00B8FF] transition-colors leading-tight">
             <span className="line-clamp-2">{metadata.title || metadata.url}</span>
             <ExternalLink size={14} className="shrink-0 mt-0.5 opacity-0 group-hover/embed:opacity-100 transition-opacity" />
          </a>
          
          {metadata.description && (
             <p className="text-[#DBDEE1] text-[13px] line-clamp-3 leading-snug font-medium opacity-80">
                {metadata.description}
             </p>
          )}

          {metadata.image && (
             <div className="mt-2 rounded-md overflow-hidden border border-white/5 bg-[#1E1F22] aspect-video flex items-center justify-center">
                <img 
                   src={metadata.image} 
                   alt="Preview" 
                   className="w-full h-full object-cover group-hover/embed:scale-105 transition-transform duration-700"
                   onError={(e) => (e.currentTarget.style.display = 'none')}
                />
             </div>
          )}
       </div>
    </div>
  );
}
