import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import ThemeSwitcher from "../components/ThemeSwitcher";

const VerifyEmail = () => {
  const { user, sendVerification, reloadUser, logout } = useAuth();
  const [cooldown, setCooldown] = useState(0);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Countdown Timer Logic
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleResend = async () => {
    if (cooldown > 0) return;
    setError("");
    setMsg("");
    try {
      await sendVerification();
      setMsg("Təsdiq e-poçtu göndərildi! Qutunuzu yoxlayın.");
      setCooldown(60); // 60 seconds cooldown
    } catch (err) {
      setError("Email göndərilərkən xəta baş verdi. Bir az sonra yenidən cəhd edin.");
    }
  };

  const handleCheckVerification = async () => {
    setIsRefreshing(true);
    await reloadUser();
    setIsRefreshing(false);
  };

  return (
    <div className="app-bg min-h-screen flex flex-col relative overflow-hidden">
      <ThemeSwitcher />
      
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-[var(--primary)] rounded-full blur-[150px] opacity-20 animate-pulse pointer-events-none" />
      
      <main className="flex-grow flex items-center justify-center p-4 relative z-10">
        <div className="w-full max-w-md card-base p-8 md:p-10 animate-fade text-center">
          
          <div className="text-6xl mb-6">✉️</div>
          <h1 className="text-3xl font-black text-gradient tracking-tighter mb-2">E-poçtunuzu Təsdiqləyin</h1>
          
          <p className="text-[var(--text-muted)] text-sm font-bold mb-6">
            <span className="text-[var(--primary)]">{user?.email}</span> ünvanına təsdiq linki göndərdik. Oyuna başlamaq üçün e-poçtunuzu təsdiqləyin.
          </p>

          <div className="space-y-4">
            <button 
              onClick={handleCheckVerification} 
              disabled={isRefreshing}
              className="btn-primary w-full"
            >
              {isRefreshing ? "Yoxlanılır..." : "TƏSDİQLƏDİM (YENİLƏ)"}
            </button>

            <button 
              onClick={handleResend} 
              disabled={cooldown > 0}
              className="w-full py-4 rounded-xl font-black text-xs uppercase tracking-widest border-2 border-[var(--border-color)] text-[var(--text-main)] hover:bg-[var(--bg-main)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {cooldown > 0 ? `Yenidən göndər (${cooldown}s)` : "Yenidən Göndər"}
            </button>
            
            <button 
              onClick={logout}
              className="text-xs font-bold text-red-500 hover:underline pt-2"
            >
              Fərqli hesabla daxil ol
            </button>
          </div>

          {msg && <p className="text-green-500 text-xs font-bold bg-green-500/10 p-3 rounded mt-4">{msg}</p>}
          {error && <p className="text-red-500 text-xs font-bold bg-red-500/10 p-3 rounded mt-4">{error}</p>}

        </div>
      </main>
    </div>
  );
};

export default VerifyEmail;