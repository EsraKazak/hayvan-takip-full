import React, { useState } from "react";
import { authApi, type AuthResponse } from "../api/authApi";
import {
  Home,
  Lock,
  User,
  LogIn,
  UserPlus,
  Mail,
  Warehouse,
} from "lucide-react";
import { toast } from "sonner";

interface LoginPageProps {
  onLoginSuccess: (authData: AuthResponse) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<"LOGIN" | "REGISTER">("LOGIN");
  const [fullName, setFullName] = useState("");
  const [farmName, setFarmName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    if (mode === "REGISTER" && !fullName.trim()) return;

    try {
      setLoading(true);
      const response =
        mode === "LOGIN"
          ? await authApi.login({
              email: email.trim(),
              password: password.trim(),
            })
          : await authApi.register({
              fullName: fullName.trim(),
              email: email.trim(),
              password: password.trim(),
              farmName: farmName.trim() || undefined,
            });

      if (response.token) {
        localStorage.setItem("auth_token", response.token);
      }
      localStorage.setItem("auth_user", JSON.stringify(response));

      toast.success(
        mode === "LOGIN"
          ? `Hoş geldiniz, ${response.fullName}!`
          : "Hesabınız başarıyla oluşturuldu!",
      );
      onLoginSuccess(response);
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        (mode === "LOGIN"
          ? "E-posta adresi veya şifre hatalı!"
          : "Kayıt sırasında bir hata oluştu.");
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-gray-50 to-emerald-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 max-w-md w-full p-8">
        {/* Logo & Başlık */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="bg-emerald-700 p-3.5 rounded-2xl shadow-md mb-4">
            <Home className="h-8 w-8 text-emerald-100" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            Çiftlik Takip Sistemi
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {mode === "LOGIN"
              ? "Yönetim paneline erişmek için giriş yapın"
              : "Yeni çiftlik hesabı oluşturun"}
          </p>
        </div>

        {/* Giriş / Kayıt Sekmeleri */}
        <div className="grid grid-cols-2 gap-1 bg-gray-100 p-1 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => setMode("LOGIN")}
            className={`py-2 text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              mode === "LOGIN"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <LogIn className="h-4 w-4" />
            Giriş Yap
          </button>
          <button
            type="button"
            onClick={() => setMode("REGISTER")}
            className={`py-2 text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              mode === "REGISTER"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <UserPlus className="h-4 w-4" />
            Kayıt Ol
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "REGISTER" && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Ad Soyad (*)
                </label>
                <div className="relative">
                  <User className="h-4 w-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    minLength={2}
                    placeholder="Örn: Ahmet Yılmaz"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Çiftlik / İşletme Adı (Opsiyonel)
                </label>
                <div className="relative">
                  <Warehouse className="h-4 w-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    placeholder="Örn: Anadolu Besi Çiftliği"
                    value={farmName}
                    onChange={(e) => setFarmName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              E-posta Adresi
            </label>
            <div className="relative">
              <Mail className="h-4 w-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="ornek@ciftlik.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Şifre
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                minLength={6}
                autoComplete={
                  mode === "LOGIN" ? "current-password" : "new-password"
                }
                placeholder="En az 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl shadow-sm transition-colors disabled:opacity-50 mt-2"
          >
            {mode === "LOGIN" ? (
              <LogIn className="h-4 w-4" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            {loading
              ? "İşleniyor..."
              : mode === "LOGIN"
                ? "Giriş Yap"
                : "Hesap Oluştur"}
          </button>
        </form>
      </div>
    </div>
  );
};
