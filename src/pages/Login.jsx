import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import ThemeSwitcher from "../components/ThemeSwitcher";
import GoogleSignInButton from "../components/GoogleSignInButton"; // <-- Your new button!

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      return setError("Email və şifrəni daxil edin.");
    }

    setLoading(true);
    try {
      await login(email, password);
      navigate("/"); // Send to Home on success
    } catch (err) {
      console.error(err);
      setError("Email və ya şifrə yanlışdır.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen app-bg flex flex-col items-center justify-center p-4 relative">
      <ThemeSwitcher />
      
      <div className="card-base p-8 w-full max-w-md animate-fade shadow-2xl">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-black text-gradient uppercase tracking-widest mb-2">Daxil Ol</h2>
          <p className="text-[var(--text-muted)] text-xs font-bold">Yenidən xoş gəldiniz! Oyuna davam edin.</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-xl text-sm font-bold text-center mb-6 animate-fade">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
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

          <button 
            type="submit" 
            disabled={loading} 
            className="w-full py-4 rounded-xl font-black text-sm uppercase tracking-widest bg-[var(--primary)] text-[var(--bg-main)] hover:brightness-110 shadow-lg shadow-[var(--primary)]/20 transition-all disabled:opacity-50 mt-4"
          >
            {loading ? "GÖZLƏYİN..." : "DAXİL OL 🚀"}
          </button>
        </form>

        {/* --- GOOGLE DIVIDER --- */}
        <div className="flex items-center my-6 opacity-50">
          <div className="flex-1 border-t border-[var(--border-color)]"></div>
          <span className="px-4 text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)]">VƏ YA</span>
          <div className="flex-1 border-t border-[var(--border-color)]"></div>
        </div>

        {/* --- GOOGLE BUTTON --- */}
        <GoogleSignInButton />

        <div className="mt-8 text-center">
          <p className="text-xs font-bold text-[var(--text-muted)]">
            Hesabınız yoxdur?{" "}
            <Link to="/register" className="text-[var(--primary)] hover:underline ml-1">
              Qeydiyyatdan keçin
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;