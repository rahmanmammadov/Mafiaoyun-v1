import React, { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const CompleteProfile = () => {
  const { userProfile, completeProfile } = useAuth();
  const navigate = useNavigate();
  const [nickname, setNickname] = useState("");
  const [gender, setGender] = useState("");
  const [loading, setLoading] = useState(false);

  // If they somehow got here but don't need a profile, send them away
  if (!userProfile?.needsProfile) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nickname.trim() || !gender) return alert("Bütün xanaları doldurun!");
    
    setLoading(true);
    try {
      await completeProfile(nickname, gender);
      navigate("/", { replace: true });
    } catch (error) {
      console.error(error);
      alert("Xəta baş verdi.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen app-bg flex flex-col items-center justify-center p-4">
      <div className="card-base p-8 w-full max-w-md animate-fade">
        <h2 className="text-2xl font-black text-center mb-2">Google ilə Qeydiyyat</h2>
        <p className="text-[var(--text-muted)] text-sm font-bold text-center mb-6">
          Oyuna başlamaq üçün profilinizi tamamlayın.
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-[var(--text-muted)] uppercase mb-2">Ləqəb</label>
            <input 
              type="text" 
              value={nickname} 
              onChange={(e) => setNickname(e.target.value)} 
              className="w-full bg-[var(--bg-main)] border border-[var(--border-color)] rounded-xl p-3 text-white focus:border-[var(--primary)] outline-none transition-colors"
              placeholder="Oyundakı adınız..."
              maxLength={15}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--text-muted)] uppercase mb-2">Cinsiyyət</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setGender("male")}
                className={`p-3 rounded-xl border-2 font-black text-sm flex items-center justify-center gap-2 transition-all ${
                  gender === "male" 
                    ? "border-blue-500 bg-blue-500/10 text-blue-400" 
                    : "border-[var(--border-color)] text-[var(--text-muted)] hover:border-blue-500/50"
                }`}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M20.25 3.75h-5.25v1.5h3.44l-4.57 4.57a7.5 7.5 0 101.06 1.06l4.57-4.57v3.44h1.5v-5.25a.75.75 0 00-.75-.75zM10.5 19.5a6 6 0 110-12 6 6 0 010 12z"/></svg>
                KİŞİ
              </button>
              <button
                type="button"
                onClick={() => setGender("female")}
                className={`p-3 rounded-xl border-2 font-black text-sm flex items-center justify-center gap-2 transition-all ${
                  gender === "female" 
                    ? "border-pink-500 bg-pink-500/10 text-pink-400" 
                    : "border-[var(--border-color)] text-[var(--text-muted)] hover:border-pink-500/50"
                }`}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.25a7.5 7.5 0 00-1.5 14.85v3.65h-2.25v1.5h2.25v1.5h1.5v-1.5h2.25v-1.5h-2.25v-3.65A7.5 7.5 0 0012 2.25zM12 15.75a6 6 0 110-12 6 6 0 010 12z"/></svg>
                QADIN
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-4 mt-4">
            {loading ? "GÖZLƏYİN..." : "TAMAMLA VƏ BAŞLA 🚀"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CompleteProfile;