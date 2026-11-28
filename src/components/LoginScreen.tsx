import React, { useState } from 'react';
import { Lock, User, ArrowRight, Store } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (username: string, pass: string) => Promise<{ success: boolean; message?: string }>;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMessage('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    const res = await onLogin(username.trim(), password.trim());
    setLoading(false);

    if (!res.success) {
      setErrorMessage(res.message || 'Sai thông tin đăng nhập');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1b3524] via-[#284935] to-[#376348] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center px-4">
        {/* Brand Logo */}
        <div className="inline-flex w-24 h-24 rounded-3xl overflow-hidden shadow-2xl border-2 border-[#4c7e5d] mb-4 bg-[#376348] items-center justify-center">
          <img src="/logo.png" alt="Mèn Trà & Cà Phê" className="w-full h-full object-cover" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-[#FAF6F0] tracking-tight">
          MÈN &CAFE PHAN ĐÌNH PHÙNG
        </h2>
        <p className="mt-1 text-sm text-[#C6DFC9] font-medium flex items-center justify-center gap-1.5">
          <Store className="w-4 h-4 text-[#E8D8C4]" /> Cửa Hàng Số 2 - Sổ Kiểm Kê Kho & Bar
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white/98 backdrop-blur-md py-8 px-6 shadow-2xl rounded-3xl sm:px-10 border border-[#446c51]/30">
          <form className="space-y-4" onSubmit={handleSubmit}>
            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {errorMessage}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Tên Đăng Nhập
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="admin hoặc nhanvien..."
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#376348]/20 focus:border-[#284935] font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Mật Khẩu
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#376348]/20 focus:border-[#284935] font-medium"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold text-[#FAF6F0] bg-[#284935] hover:bg-[#1f3b2a] active:scale-[0.99] transition shadow-lg shadow-[#284935]/25 cursor-pointer disabled:opacity-70 mt-2"
            >
              <span>{loading ? 'Đang Đăng Nhập...' : 'Đăng Nhập Vào Hệ Thống'}</span>
              <ArrowRight className="w-4 h-4 text-[#E8D8C4]" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
