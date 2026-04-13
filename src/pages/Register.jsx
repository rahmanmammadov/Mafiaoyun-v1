import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import ThemeSwitcher from "../components/ThemeSwitcher";

const Register = () => {
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // NEW: Gender state
  const [gender, setGender] = useState(""); 
  
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // NEW: Validation to ensure gender is selected
    if (!nickname.trim() || !email.trim() || !password || !gender) {
      return setError("Zəhmət olmasa bütün xanaları doldurun və cinsiyyətinizi seçin.");
    }

    if (password.length < 6) {
      return setError("Şifrə ən azı 6 simvol olmalıdır.");
    }

    setLoading(true);
    try {
      // UPDATED: Now passes 'gender' to the AuthContext signup function
      await signup(email, password, nickname, gender);
      navigate("/verify"); // Or wherever you route users to verify their email
    } catch (err) {
      console.error(err);
      if (err.code === "auth/email-already-in-use") {
        setError("Bu email artıq istifadə olunur.");
      } else {
        setError("Qeydiyyat zamanı xəta baş verdi.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen app-bg flex flex-col items-center justify-center p-4 relative">
      <ThemeSwitcher />
      
      <div className="card-base p-8 w-full max-w-md animate-fade shadow-2xl">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-black text-gradient uppercase tracking-widest mb-2">Qeydiyyat</h2>
          <p className="text-[var(--text-muted)] text-xs font-bold">Yeni hesab yaradın və oyuna qoşulun.</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-xl text-sm font-bold text-center mb-6 animate-fade">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* NICKNAME */}
          <div>
            <label className="block text-xs font-bold text-[var(--text-muted)] uppercase mb-2 ml-1">Ləqəb</label>
            <input 
              type="text" 
              value={nickname} 
              onChange={(e) => setNickname(e.target.value)} 
              className="w-full bg-[var(--bg-main)] border border-[var(--border-color)] rounded-xl p-3.5 text-[var(--text-main)] font-bold focus:border-[var(--primary)] outline-none transition-colors"
              placeholder="Oyundakı adınız..."
              maxLength={15}
            />
          </div>

          {/* EMAIL */}
          <div>
            <label className="block text-xs font-bold text-[var(--text-muted)] uppercase mb-2 ml-1">Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              className="w-full bg-[var(--bg-main)] border border-[var(--border-color)] rounded-xl p-3.5 text-[var(--text-main)] font-bold focus:border-[var(--primary)] outline-none transition-colors"
              placeholder="nümunə@email.com"
            />
          </div>

          {/* PASSWORD */}
          <div>
            <label className="block text-xs font-bold text-[var(--text-muted)] uppercase mb-2 ml-1">Şifrə</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              className="w-full bg-[var(--bg-main)] border border-[var(--border-color)] rounded-xl p-3.5 text-[var(--text-main)] font-bold focus:border-[var(--primary)] outline-none transition-colors"
              placeholder="••••••••"
            />
          </div>

          {/* NEW: GENDER SELECTION */}
          <div>
            <label className="block text-xs font-bold text-[var(--text-muted)] uppercase mb-2 ml-1">Cinsiyyət</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setGender("male")}
                className={`p-3.5 rounded-xl border-2 font-black text-sm flex items-center justify-center gap-2 transition-all ${
                  gender === "male" 
                    ? "border-blue-500 bg-blue-500/10 text-blue-500 scale-[1.02] shadow-lg shadow-blue-500/20" 
                    : "border-[var(--border-color)] text-[var(--text-muted)] hover:border-blue-500/50 bg-[var(--bg-main)]"
                }`}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M20.25 3.75h-5.25v1.5h3.44l-4.57 4.57a7.5 7.5 0 101.06 1.06l4.57-4.57v3.44h1.5v-5.25a.75.75 0 00-.75-.75zM10.5 19.5a6 6 0 110-12 6 6 0 010 12z"/></svg>
                KİŞİ
              </button>
              <button
                type="button"
                onClick={() => setGender("female")}
                className={`p-3.5 rounded-xl border-2 font-black text-sm flex items-center justify-center gap-2 transition-all ${
                  gender === "female" 
                    ? "border-pink-500 bg-pink-500/10 text-pink-500 scale-[1.02] shadow-lg shadow-pink-500/20" 
                    : "border-[var(--border-color)] text-[var(--text-muted)] hover:border-pink-500/50 bg-[var(--bg-main)]"
                }`}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.25a7.5 7.5 0 00-1.5 14.85v3.65h-2.25v1.5h2.25v1.5h1.5v-1.5h2.25v-1.5h-2.25v-3.65A7.5 7.5 0 0012 2.25zM12 15.75a6 6 0 110-12 6 6 0 010 12z"/></svg>
                QADIN
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            className="w-full py-4 rounded-xl font-black text-sm uppercase tracking-widest bg-[var(--primary)] text-[var(--bg-main)] hover:brightness-110 shadow-lg shadow-[var(--primary)]/20 transition-all disabled:opacity-50 mt-4"
          >
            {loading ? "GÖZLƏYİN..." : "QEYDİYYATDAN KEÇ 🚀"}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-xs font-bold text-[var(--text-muted)]">
            Artıq hesabınız var?{" "}
            <Link to="/login" className="text-[var(--primary)] hover:underline ml-1">
              Daxil olun
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;