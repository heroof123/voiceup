import { useEffect, useState } from 'react';
import { X, Search, Download, Star, Crown, Eye } from 'lucide-react';
import { useThemeStore } from '../store/useThemeStore';
import { useAuthStore } from '../store/useAuthStore';

interface ThemeMarketplaceProps {
  onClose: () => void;
}

export default function ThemeMarketplace({ onClose }: ThemeMarketplaceProps) {
  const { themes, fetchThemes, purchaseTheme, applyTheme } = useThemeStore();
  const { token } = useAuthStore();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('popular');
  const [selectedTheme, setSelectedTheme] = useState<any>(null);

  useEffect(() => {
    fetchThemes(sort, search);
  }, [sort, search, fetchThemes]);

  const handlePurchase = async (themeId: string) => {
    if (!token) return;
    try {
      await purchaseTheme(token, themeId);
      alert('Tema başarıyla satın alındı!');
    } catch (error: any) {
      alert(error.message || 'Satın alma başarısız');
    }
  };

  const handlePreview = (theme: any) => {
    setSelectedTheme(theme);
  };

  const handleApply = (theme: any) => {
    applyTheme(theme);
    alert('Tema uygulandı!');
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[200] p-4">
      <div className="bg-[#1E1F22] rounded-2xl w-full max-w-7xl h-[90vh] shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#2B2D31]">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
              <Palette size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white">Tema Marketplace</h2>
              <p className="text-[#B5BAC1] text-sm">Özel temalarla arayüzünüzü kişiselleştirin</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg transition text-white">
            <X size={24} />
          </button>
        </div>

        {/* Filters */}
        <div className="p-6 border-b border-[#2B2D31] flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B5BAC1]" size={20} />
            <input
              type="text"
              placeholder="Tema ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#2B2D31] text-white pl-10 pr-4 py-2 rounded-lg outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-[#2B2D31] text-white px-4 py-2 rounded-lg outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="popular">En Popüler</option>
            <option value="newest">En Yeni</option>
            <option value="rating">En Yüksek Puan</option>
          </select>
        </div>

        {/* Theme Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {themes.map((theme) => (
              <div
                key={theme.id}
                className="bg-[#2B2D31] rounded-xl overflow-hidden border border-[#1E1F22] hover:border-purple-500 transition-all group"
              >
                {/* Preview */}
                <div className="relative h-48 bg-gradient-to-br from-purple-900 to-pink-900 overflow-hidden">
                  {theme.preview ? (
                    <img src={`http://localhost:3001${theme.preview}`} alt={theme.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="text-6xl opacity-20">🎨</div>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={() => handlePreview(theme)}
                      className="p-2 bg-white/20 hover:bg-white/30 rounded-lg backdrop-blur-sm text-white transition"
                      title="Önizle"
                    >
                      <Eye size={20} />
                    </button>
                    <button
                      onClick={() => handleApply(theme)}
                      className="p-2 bg-purple-500 hover:bg-purple-600 rounded-lg text-white transition"
                      title="Uygula"
                    >
                      <Download size={20} />
                    </button>
                  </div>
                  {theme.isPremium && (
                    <div className="absolute top-2 right-2 bg-yellow-500 text-black text-xs font-bold px-2 py-1 rounded flex items-center gap-1">
                      <Crown size={12} />
                      PREMIUM
                    </div>
                  )}
                  {theme.isVerified && (
                    <div className="absolute top-2 left-2 bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded">
                      ✓ Doğrulanmış
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-4">
                  <h3 className="text-lg font-bold text-white mb-1 truncate">{theme.name}</h3>
                  <p className="text-[#B5BAC1] text-sm mb-3 line-clamp-2">{theme.description || 'Açıklama yok'}</p>

                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 text-[#B5BAC1] text-xs">
                      <img
                        src={theme.author.imageUrl ? `http://localhost:3001${theme.author.imageUrl}` : `https://ui-avatars.com/api/?name=${theme.author.username}`}
                        alt={theme.author.username}
                        className="w-5 h-5 rounded-full"
                      />
                      <span>{theme.author.username}</span>
                      {theme.author.isPremium && <Crown size={12} className="text-yellow-500" />}
                    </div>
                    <div className="flex items-center gap-1 text-yellow-500 text-sm">
                      <Star size={14} fill="currentColor" />
                      <span>{theme.rating.toFixed(1)}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-[#B5BAC1] text-xs">
                      <span className="flex items-center gap-1">
                        <Download size={12} />
                        {theme.downloads}
                      </span>
                    </div>
                    {theme.price > 0 ? (
                      <button
                        onClick={() => handlePurchase(theme.id)}
                        className="px-4 py-1.5 bg-purple-500 hover:bg-purple-600 text-white text-sm font-bold rounded transition"
                      >
                        ₺{(theme.price / 100).toFixed(2)}
                      </button>
                    ) : (
                      <button
                        onClick={() => handleApply(theme)}
                        className="px-4 py-1.5 bg-[#23A559] hover:bg-[#1a8044] text-white text-sm font-bold rounded transition"
                      >
                        ÜCRETSİZ
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {themes.length === 0 && (
            <div className="text-center py-20">
              <div className="text-6xl mb-4 opacity-20">🎨</div>
              <h3 className="text-xl font-bold text-white mb-2">Tema Bulunamadı</h3>
              <p className="text-[#B5BAC1]">Arama kriterlerinizi değiştirmeyi deneyin</p>
            </div>
          )}
        </div>
      </div>

      {/* Preview Modal */}
      {selectedTheme && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[210] p-4" onClick={() => setSelectedTheme(null)}>
          <div className="bg-[#1E1F22] rounded-xl max-w-4xl w-full p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-2xl font-bold text-white mb-4">{selectedTheme.name}</h3>
            <div className="aspect-video bg-gradient-to-br from-purple-900 to-pink-900 rounded-lg mb-4">
              {selectedTheme.preview && (
                <img src={`http://localhost:3001${selectedTheme.preview}`} alt={selectedTheme.name} className="w-full h-full object-cover rounded-lg" />
              )}
            </div>
            <p className="text-[#B5BAC1] mb-4">{selectedTheme.description}</p>
            <div className="flex gap-3">
              <button
                onClick={() => handleApply(selectedTheme)}
                className="flex-1 py-2 bg-purple-500 hover:bg-purple-600 text-white font-bold rounded transition"
              >
                Temayı Uygula
              </button>
              <button
                onClick={() => setSelectedTheme(null)}
                className="px-6 py-2 bg-[#2B2D31] hover:bg-[#35373C] text-white font-bold rounded transition"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Palette(props: any) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="13.5" cy="6.5" r=".5" />
      <circle cx="17.5" cy="10.5" r=".5" />
      <circle cx="8.5" cy="7.5" r=".5" />
      <circle cx="6.5" cy="12.5" r=".5" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
    </svg>
  );
}
