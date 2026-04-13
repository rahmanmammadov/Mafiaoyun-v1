import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import ThemeSwitcher from "../components/ThemeSwitcher";
import GoogleSignInButton from "../components/GoogleSignInButton"; // <-- Imported Google Button

const Auth = () => {
  const [mode, setMode] = useState("login"); // 'login', 'register', 'forgot'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [gender, setGender] = useState(""); // <-- ADDED: Gender state
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  
  const { login, signup, resetPassword } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMsg("");
    setLoading(true);

    try {
      if (mode === "register") {
        if (!nickname.trim()) throw new Error("Ləqəb (Nickname) daxil edin.");
        if (!gender) throw new Error("Cinsiyyət seçimi mütləqdir."); // <-- ADDED: Gender validation
        if (password.length < 6) throw new Error("Şifrə ən azı 6 simvol olmalıdır.");
        
        // UPDATED: Passing gender to the signup function
        await signup(email, password, nickname, gender); 
      } else if (mode === "login") {
        await login(email, password);
      } else if (mode === "forgot") {
        await resetPassword(email);
        setMsg("Şifrə yeniləmə linki e-poçtunuza göndərildi.");
      }
    } catch (err) {
      // Clean up standard Firebase errors for the UI
      let displayError = err.message.replace("Firebase: ", "");
      if (err.code === "auth/email-already-in-use") displayError = "Bu email artıq istifadə olunur.";
      if (err.code === "auth/invalid-credential") displayError = "Email və ya şifrə yanlışdır.";
      setError(displayError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-bg min-h-screen flex flex-col relative overflow-hidden">
      <ThemeSwitcher />
      
      {/* Background Accents */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-[var(--primary)] rounded-full blur-[150px] opacity-20 animate-pulse pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-[var(--accent)] rounded-full blur-[150px] opacity-20 animate-pulse delay-1000 pointer-events-none" />

      <main className="flex-grow flex items-center justify-center p-4 relative z-10 w-full">
        <div className="w-full max-w-md card-base p-8 md:p-10 animate-fade">
          
          <div className="text-center mb-8">
            <h1 className="text-4xl font-black text-gradient tracking-tighter mb-2">MAFIA</h1>
            <p className="text-[var(--text-muted)] text-xs font-bold uppercase tracking-widest">
              {mode === "login" ? "Sistemə Giriş" : mode === "register" ? "Yeni Hesab Yarat" : "Şifrəni Yenilə"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {mode === "register" && (
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-[var(--text-muted)] ml-1">Ləqəb (Nickname)</label>
                <input 
                  type="text" required
                  value={nickname} onChange={(e) => setNickname(e.target.value)}
                  className="input-field" placeholder="Məs: Qisasçı"
                  maxLength={15}
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-[var(--text-muted)] ml-1">E-poçt</label>
              <input 
                type="email" required
                value={email} onChange={(e) => setEmail(e.target.value)}
                className="input-field" placeholder="mail@example.com"
              />
            </div>

            {mode !== "forgot" && (
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-[var(--text-muted)] ml-1">Şifrə</label>
                <input 
                  type="password" required
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  className="input-field" placeholder="••••••••"
                />
              </div>
            )}

            {/* ADDED: GENDER SELECTION (Only visible in Register mode) */}
            {mode === "register" && (
              <div className="space-y-1 mt-2">
                <label className="text-[10px] font-black uppercase text-[var(--text-muted)] ml-1">Cinsiyyət</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setGender("male")}
                    className={`p-3 rounded-xl border-2 font-black text-xs flex items-center justify-center gap-2 transition-all ${
                      gender === "male" 
                        ? "border-blue-500 bg-blue-500/10 text-blue-500 shadow-lg shadow-blue-500/20" 
                        : "border-[var(--border-color)] text-[var(--text-muted)] hover:border-blue-500/50 bg-[var(--bg-main)]"
                    }`}
                  >
                    KİŞİ
                  </button>
                  <button
                    type="button"
                    onClick={() => setGender("female")}
                    className={`p-3 rounded-xl border-2 font-black text-xs flex items-center justify-center gap-2 transition-all ${
                      gender === "female" 
                        ? "border-pink-500 bg-pink-500/10 text-pink-500 shadow-lg shadow-pink-500/20" 
                        : "border-[var(--border-color)] text-[var(--text-muted)] hover:border-pink-500/50 bg-[var(--bg-main)]"
                    }`}
                  >
                    QADIN
                  </button>
                </div>
              </div>
            )}

            {error && <p className="text-red-500 text-xs font-bold bg-red-500/10 border border-red-500/30 p-3 rounded-xl text-center">{error}</p>}
            {msg && <p className="text-green-500 text-xs font-bold bg-green-500/10 border border-green-500/30 p-3 rounded-xl text-center">{msg}</p>}

            <button type="submit" disabled={loading} className="btn-primary mt-4 w-full py-3.5">
              {loading ? "GÖZLƏYİN..." : mode === "login" ? "GİRİŞ ET" : mode === "register" ? "QEYDİYYAT" : "LİNK GÖNDƏR"}
            </button>
          </form>

          {/* ADDED: GOOGLE SIGN IN (Visible in Login and Register) */}
          {mode !== "forgot" && (
            <div className="mt-6">
              <div className="flex items-center mb-6 opacity-50">
                <div className="flex-1 border-t border-[var(--border-color)]"></div>
                <span className="px-4 text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)]">VƏ YA</span>
                <div className="flex-1 border-t border-[var(--border-color)]"></div>
              </div>
              <GoogleSignInButton />
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 text-center text-xs font-bold text-[var(--text-muted)]">
            {mode === "login" ? (
              <>
                <button type="button" onClick={() => { setMode("register"); setError(""); setMsg(""); }} className="hover:text-[var(--primary)] transition-colors">Hesabınız yoxdur? Qeydiyyatdan keçin</button>
                <button type="button" onClick={() => { setMode("forgot"); setError(""); setMsg(""); }} className="hover:text-[var(--primary)] transition-colors">Şifrəni unutmusunuz?</button>
              </>
            ) : (
              <button type="button" onClick={() => { setMode("login"); setError(""); setMsg(""); }} className="hover:text-[var(--primary)] transition-colors">Geriyə qayıt (Giriş)</button>
            )}
          </div>

        </div>
      </main>
      
      <footer className="w-full text-center py-6 bg-[var(--bg-main)]/80 backdrop-blur-md border-t border-[var(--border-color)] mt-auto relative z-10">
        <p className="text-[var(--text-muted)] text-[10px] font-black uppercase tracking-[0.2em] opacity-60">© 2026 Built by Rahman M.</p>
      </footer>
    </div>
  );
};

export default Auth;