import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';
import { Mail, Lock, User, Loader2, Sparkles, Mic, ChevronLeft } from 'lucide-react';

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:3001/api/auth/register', { username, email, password });
      setAuth(res.data.user, res.data.token);
      navigate('/app');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Kayıt işlemi başarısız (Sunucu bağlantısını kontrol edin)');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] flex items-center justify-center p-6 relative overflow-hidden font-sans selection:bg-indigo-500/30">
      {/* Background Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] bg-indigo-600/10 rounded-full blur-[120px] mix-blend-screen" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] bg-fuchsia-600/10 rounded-full blur-[120px] mix-blend-screen" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-[0.03] mix-blend-overlay" />
      </div>

      <div className="max-w-md w-full relative z-10 animate-fade-in-up">
        {/* Back to Home */}
        <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8 group font-medium text-sm">
          <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-white/10 group-hover:-translate-x-1 transition-all">
            <ChevronLeft className="w-4 h-4" />
          </div>
          Ana Sayfaya Dön
        </Link>

        {/* Card */}
        <div className="bg-[#0F1115]/90 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-8 md:p-10 shadow-[0_0_80px_rgba(79,70,229,0.15)] relative overflow-hidden">
          
          {/* Subtle Glow inside card */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-500/20 rounded-full blur-[60px] pointer-events-none" />

          {/* Header */}
          <div className="text-center mb-10">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-6 shadow-inner">
              <Mic className="w-8 h-8 text-indigo-400" />
            </div>
            <h2 className="text-3xl font-black text-white mb-2 tracking-tight">Hesap Oluştur</h2>
            <p className="text-gray-400 text-sm">VoiceUp ailesine katılmak için ilk adımı at.</p>
          </div>
          
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 px-4 py-3 rounded-xl mb-8 text-sm text-center flex items-center justify-center gap-2 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
              {error}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Kullanıcı Adı</label>
              <div className="relative group/input">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within/input:text-indigo-400 transition-colors">
                  <User className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="w-full pl-12 pr-4 py-3.5 bg-[#181A20] border border-white/5 text-white rounded-xl focus:outline-none focus:border-indigo-500/50 focus:bg-[#1a1c23] transition-all placeholder-gray-600 font-medium shadow-inner"
                  placeholder="supergamer123"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">E-posta Adresi</label>
              <div className="relative group/input">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within/input:text-indigo-400 transition-colors">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-12 pr-4 py-3.5 bg-[#181A20] border border-white/5 text-white rounded-xl focus:outline-none focus:border-indigo-500/50 focus:bg-[#1a1c23] transition-all placeholder-gray-600 font-medium shadow-inner"
                  placeholder="ornek@mail.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Şifre</label>
              <div className="relative group/input">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within/input:text-indigo-400 transition-colors">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-12 pr-4 py-3.5 bg-[#181A20] border border-white/5 text-white rounded-xl focus:outline-none focus:border-indigo-500/50 focus:bg-[#1a1c23] transition-all placeholder-gray-600 font-medium shadow-inner font-mono tracking-widest"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black text-lg rounded-xl shadow-lg shadow-indigo-600/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                <>
                  <Sparkles className="w-5 h-5" /> Hemen Kayıt Ol
                </>
              )}
            </button>
          </form>

          {/* Or Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/5"></span>
            </div>
            <div className="relative flex justify-center text-[10px] font-bold tracking-widest uppercase">
              <span className="bg-[#0F1115] px-4 text-gray-500">veya şununla devam et</span>
            </div>
          </div>

          <button
            onClick={() => {}} // Firebase integration placeholder
            className="w-full py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center space-x-3 group hover:border-white/20"
          >
            <svg className="w-5 h-5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
              <path fill="#EA4335" d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582L19.91 3C17.782 1.145 15.055 0 12 0 7.273 0 3.191 2.691 1.245 6.655l4.021 3.11z" />
              <path fill="#34A853" d="M16.04 18.013c-1.09.582-2.39.909-3.791.909-3.218 0-5.954-2.145-6.955-5.091l-4.045 3.127C3.19 21.091 7.273 24 12 24c3.055 0 5.782-1.091 7.736-2.945l-3.727-3.042z" />
              <path fill="#4285F4" d="M19.736 21.055C22.418 18.509 24 15.11 24 11.236c0-.854-.082-1.691-.236-2.527H12v4.8h6.736c-.29 1.527-1.155 2.818-2.455 3.691l3.455 2.855z" />
              <path fill="#FBBC05" d="M5.291 14.182c-.255-.764-.391-1.573-.391-2.436 0-.864.136-1.673.4-2.436L1.273 6.2C.464 7.855 0 9.71 0 11.645c0 1.936.464 3.791 1.273 5.445l4.018-3.118z" />
            </svg>
            <span className="text-sm">Google Hesabınla Bağlan</span>
          </button>

          <p className="mt-8 text-center text-sm text-gray-400 font-medium">
            Zaten hesabın var mı?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 transition-colors font-bold underline underline-offset-4 decoration-indigo-500/30 hover:decoration-indigo-400">
              Giriş Yap
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
