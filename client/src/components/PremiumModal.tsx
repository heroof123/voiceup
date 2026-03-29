import { useEffect } from 'react';
import { X, Crown, Zap, Star, Check, TrendingUp } from 'lucide-react';
import { usePremiumStore } from '../store/usePremiumStore';
import { useAuthStore } from '../store/useAuthStore';

interface PremiumModalProps {
  onClose: () => void;
}

export default function PremiumModal({ onClose }: PremiumModalProps) {
  const { status, fetchStatus, activatePremium } = usePremiumStore();
  const { token } = useAuthStore();

  useEffect(() => {
    if (token) fetchStatus(token);
  }, [token, fetchStatus]);

  const handleActivate = async (tier: string, duration: number) => {
    if (!token) return;
    try {
      await activatePremium(token, tier, duration);
      alert(`${tier} Premium ${duration} ay için aktif edildi!`);
    } catch (error) {
      alert('Premium aktivasyonu başarısız oldu');
    }
  };

  const tiers = [
    {
      name: 'BASIC',
      displayName: 'Basic',
      icon: <Star className="text-blue-400" size={32} />,
      price: '₺49',
      color: 'from-blue-500 to-blue-600',
      features: [
        '5GB Depolama',
        'HD Görüntülü Aramalar',
        'Özel Emoji Paketi',
        'Reklamsız Deneyim',
        'Öncelikli Destek'
      ]
    },
    {
      name: 'PLUS',
      displayName: 'Plus',
      icon: <Zap className="text-purple-400" size={32} />,
      price: '₺99',
      color: 'from-purple-500 to-purple-600',
      popular: true,
      features: [
        '10GB Depolama',
        '4K Görüntülü Aramalar',
        'Tüm Emoji Paketleri',
        'Özel Ses Efektleri',
        'Tema Marketplace Erişimi',
        'Gelişmiş İstatistikler',
        'Öncelikli Destek'
      ]
    },
    {
      name: 'ULTIMATE',
      displayName: 'Ultimate',
      icon: <Crown className="text-yellow-400" size={32} />,
      price: '₺199',
      color: 'from-yellow-500 to-yellow-600',
      features: [
        '20GB Depolama',
        '4K 60FPS Görüntülü Aramalar',
        'Sınırsız Emoji & Efektler',
        'Özel Badge & Profil Sertifikası',
        'Creator Fund Erişimi',
        'Tema Satış Yetkisi',
        'VIP Destek',
        'Erken Erişim Özellikleri'
      ]
    }
  ];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[200] p-4 overflow-y-auto">
      <div className="bg-[#1E1F22] rounded-2xl w-full max-w-6xl shadow-2xl relative my-8">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-lg transition text-white z-10"
        >
          <X size={24} />
        </button>

        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-yellow-600 p-8 rounded-t-2xl text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-black/20" />
          <div className="relative z-10">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Crown size={48} className="text-yellow-300 animate-pulse" />
              <h1 className="text-5xl font-black text-white tracking-tight">VoiceUp Premium</h1>
            </div>
            <p className="text-xl text-white/90 font-medium">Deneyiminizi bir üst seviyeye taşıyın</p>
          </div>
        </div>

        {/* Current Status */}
        {status && (
          <div className="p-6 bg-[#2B2D31] border-b border-[#1E1F22]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white mb-1">Mevcut Durum</h3>
                <p className="text-[#B5BAC1]">
                  {status.isPremium ? (
                    <>
                      <span className="text-[#23A559] font-bold">{status.tier} Premium</span> aktif
                      {status.expiry && ` - ${new Date(status.expiry).toLocaleDateString('tr-TR')} tarihine kadar`}
                    </>
                  ) : (
                    'Premium üyeliğiniz bulunmuyor'
                  )}
                </p>
              </div>
              <div className="text-right">
                <div className="text-sm text-[#B5BAC1] mb-1">Depolama</div>
                <div className="flex items-center gap-2">
                  <div className="w-32 h-2 bg-[#1E1F22] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all"
                      style={{ width: `${Math.min(status.storage.percentage, 100)}%` }}
                    />
                  </div>
                  <span className="text-white font-bold text-sm">
                    {status.storage.used.toFixed(0)}MB / {status.storage.limit}MB
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Pricing Cards */}
        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tiers.map((tier) => (
              <div
                key={tier.name}
                className={`relative bg-[#2B2D31] rounded-xl overflow-hidden border-2 transition-all hover:scale-105 ${
                  tier.popular ? 'border-purple-500 shadow-lg shadow-purple-500/20' : 'border-transparent'
                }`}
              >
                {tier.popular && (
                  <div className="absolute top-0 right-0 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg flex items-center gap-1">
                    <TrendingUp size={12} />
                    EN POPÜLER
                  </div>
                )}

                <div className={`bg-gradient-to-br ${tier.color} p-6 text-center`}>
                  <div className="mb-3">{tier.icon}</div>
                  <h3 className="text-2xl font-black text-white mb-2">{tier.displayName}</h3>
                  <div className="text-4xl font-black text-white mb-1">{tier.price}</div>
                  <div className="text-white/80 text-sm">/ ay</div>
                </div>

                <div className="p-6">
                  <ul className="space-y-3 mb-6">
                    {tier.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-[#DBDEE1]">
                        <Check size={20} className="text-[#23A559] shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => handleActivate(tier.name, 1)}
                    className={`w-full py-3 rounded-lg font-bold text-white transition-all bg-gradient-to-r ${tier.color} hover:shadow-lg hover:shadow-${tier.color}/50`}
                  >
                    Şimdi Başla
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center text-[#B5BAC1] text-sm">
            <p>💳 Güvenli ödeme ile tüm kartlar kabul edilir</p>
            <p className="mt-2">🔄 İstediğiniz zaman iptal edebilirsiniz</p>
          </div>
        </div>
      </div>
    </div>
  );
}
