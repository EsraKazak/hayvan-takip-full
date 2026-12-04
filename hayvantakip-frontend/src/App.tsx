import { useEffect, useState } from "react";
import { Navbar } from "./components/Navbar";
import { SectionsPage } from "./pages/SectionsPage";
import { AnimalsPage } from "./pages/AnimalsPage";
import { DashboardPage } from "./pages/DashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { authApi, type AuthResponse } from "./api/authApi";
import { Toaster, toast } from "sonner";

export function App() {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("auth_token"),
  );
  const [currentUser, setCurrentUser] = useState<AuthResponse | null>(() => {
    const savedUser = localStorage.getItem("auth_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [activeTab, setActiveTab] = useState<
    "sections" | "animals" | "dashboard"
  >("sections");

  useEffect(() => {
    // Sayfa yenilendiğinde mevcut token geçerli mi backend'den doğrula
    const storedToken = localStorage.getItem("auth_token");
    if (storedToken) {
      authApi
        .getMe()
        .then((user) => {
          setCurrentUser(user);
          localStorage.setItem("auth_user", JSON.stringify(user));
        })
        .catch(() => {
          localStorage.removeItem("auth_token");
          localStorage.removeItem("auth_user");
          setToken(null);
          setCurrentUser(null);
        });
    }

    const handleAutoLogout = () => {
      setToken(null);
      setCurrentUser(null);
      toast.error("Oturum süreniz doldu, lütfen tekrar giriş yapın.");
    };

    window.addEventListener("auth:logout", handleAutoLogout);
    return () => window.removeEventListener("auth:logout", handleAutoLogout);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    setToken(null);
    setCurrentUser(null);
    toast.info("Çıkış yapıldı.");
  };

  if (!token) {
    return (
      <>
        <Toaster position="top-right" richColors closeButton />
        <LoginPage
          onLoginSuccess={(authData) => {
            setToken(authData.token);
            setCurrentUser(authData);
          }}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" richColors closeButton />
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
        currentUser={currentUser}
      />

      <main>
        {activeTab === "dashboard" && (
          <DashboardPage
            onNavigateToSections={() => setActiveTab("sections")}
            onNavigateToAnimals={() => setActiveTab("animals")}
          />
        )}
        {activeTab === "sections" && <SectionsPage />}
        {activeTab === "animals" && <AnimalsPage />}
      </main>
    </div>
  );
}

export default App;
