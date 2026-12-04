import React, { useState } from "react";
import { authApi, type AuthResponse } from "../api/authApi";
import { toast } from "sonner";
import { Warehouse, LogIn, UserPlus, Mail, Lock, User } from "lucide-react";

interface AuthPageProps {
  onAuthSuccess: (authData: AuthResponse) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onAuthSuccess }) => {
  const [mode, setMode] = useState<"LOGIN" | "REGISTER">("LOGIN");
  const [loading, setLoading] = useState(false);

  // Form alanları
  const [fullName, setFullName] = useState("");
  const [farmName, setFarmName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response =
        mode === "LOGIN"
          ? await authApi.login({ email, password })
          : await authApi.register({
              fullName,
              email,
              password,
              farmName: farmName.trim() || undefined,
            });

      if (response.token) {
        localStorage.setItem("token", response.token);
      }
      localStorage.setItem("user", JSON.stringify(response));

      toast.success(
        mode === "LOGIN"
          ? `Hoş geldiniz, ${response.fullName}!`
          : "Hesabınız başarıyla oluşturuldu!",
      );
      onAuthSuccess(response);
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        (mode === "LOGIN"
          ? "E-posta veya şifre hatalı!"
          : "Kayıt sırasında bir hata oluştu.");
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-gray-900 to-gray-800 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
        {/* Üst Marka Alanı */}
        <div className="bg-emerald-700 text-white p-6 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/15 mb-3">
            <Warehouse className="h-7 w-7 text-emerald-200" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            Çiftlik & Sürü Takip
          </h1>
          <p className="text-emerald-100 text-xs mt-1">
            Çok Kullanıcılı Akıllı Ahır, Padok ve Sağlık Yönetimi
          </p>
        </div>

        {/* Sekme Geçişi */}
        <div className="grid grid-cols-2 border-b border-gray-200 bg-gray-50">
          <button
            type="button"
            onClick={() => setMode("LOGIN")}
            className={`py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
              mode === "LOGIN"
                ? "bg-white text-emerald-700 border-b-2 border-emerald-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <LogIn className="h-4 w-4" />
            Giriş Yap
          </button>
          <button
            type="button"
            onClick={() => setMode("REGISTER")}
            className={`py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
              mode === "REGISTER"
                ? "bg-white text-emerald-700 border-b-2 border-emerald-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <UserPlus className="h-4 w-4" />
            Kayıt Ol
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {mode === "REGISTER" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Ad Soyad (*)
                </label>
                <div className="relative">
                  <User className="h-4 w-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Örn: Ahmet Yılmaz"
                    className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Çiftlik / İşletme Adı (Opsiyonel)
                </label>
                <div className="relative">
                  <Warehouse className="h-4 w-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={farmName}
                    onChange={(e) => setFarmName(e.target.value)}
                    placeholder="Örn: Anadolu Besi Çiftliği"
                    className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              E-posta Adresi (*)
            </label>
            <div className="relative">
              <Mail className="h-4 w-4 text-gray-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ornek@ciftlik.com"
                className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Şifre (*)
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-gray-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="En az 6 karakter"
                className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-lg font-semibold text-sm transition-colors shadow-sm disabled:opacity-50"
          >
            {loading
              ? "İşleniyor..."
              : mode === "LOGIN"
                ? "Sisteme Giriş Yap"
                : "Ücretsiz Hesap Oluştur"}
          </button>
        </form>
      </div>
    </div>
  );
};
