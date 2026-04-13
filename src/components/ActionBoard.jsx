import React, { useState } from "react";
import { 
  submitNightAction, 
  confirmDon, 
  resolveNight, 
  submitVote 
} from "../services/game";

const ActionBoard = ({ roomId, player, players, room }) => {
  const [loading, setLoading] = useState(false);

  // Filter out dead players
  const alivePlayers = players.filter(p => p.isAlive);

  // ==========================================
  // HANDLERS
  // ==========================================
  const handleTargetClick = async (targetUid) => {
    if (loading) return;
    setLoading(true);
    try {
      await submitNightAction(roomId, player.role, targetUid);
    } catch (err) {
      alert("Xəta: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDonConfirm = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await confirmDon(roomId);
      await resolveNight(roomId); 
    } catch (err) {
      alert("Xəta: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVoteClick = async (targetUid) => {
    if (loading) return;
    setLoading(true);
    try {
      await submitVote(roomId, player.uid, targetUid);
    } catch (err) {
      alert("Səsvermə xətası: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // VIEW: VOTING PHASE
  // ==========================================
  if (room.phase === "VOTING") {
    return (
      <div className="card-base p-6 border-2 border-orange-500/50 bg-orange-500/5 animate-fade">
        <div className="text-center mb-6">
          <h3 className="text-xl font-black text-orange-500 uppercase tracking-widest mb-1">🗳️ Səsvermə Vaxtı!</h3>
          <p className="text-[var(--text-muted)] text-xs font-bold">Şübhələndiyiniz şəxsə səs verin:</p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {alivePlayers.map(p => {
            const isSelected = player.voteTarget === p.uid;
            return (
              <button 
                key={p.uid}
                onClick={() => handleVoteClick(p.uid)}
                disabled={!player.isAlive || loading}
                className={`relative flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                  isSelected 
                    ? "border-orange-500 bg-orange-500 text-white shadow-lg shadow-orange-500/30 scale-105" 
                    : "border-[var(--border-color)] bg-[var(--bg-main)] text-[var(--text-main)] hover:border-orange-500/50"
                } ${!player.isAlive ? "opacity-50 cursor-not-allowed grayscale" : ""}`}
              >
                <span className="text-sm font-black truncate w-full text-center">
                  {p.nickname} {/* FIXED: Was displayName */}
                </span>
                {isSelected && <div className="absolute -top-2 -right-2 w-6 h-6 bg-white text-orange-500 rounded-full flex items-center justify-center text-xs font-black shadow">✓</div>}
              </button>
            );
          })}
        </div>
        {!player.isAlive && <p className="text-red-500 text-xs font-bold text-center mt-4 bg-red-500/10 py-2 rounded">Siz ölüsünüz, səs verə bilməzsiniz.</p>}
      </div>
    );
  }

  // ==========================================
  // VIEW: NIGHT PHASE
  // ==========================================
  if (room.phase === "NIGHT") {
    
    // 🔪 MAFIA PANEL
    if (player.role === "MAFIA") {
      return (
        <div className="card-base p-6 border-2 border-red-500/50 bg-red-500/5 animate-fade">
          <div className="text-center mb-6">
            <h3 className="text-xl font-black text-red-500 uppercase tracking-widest mb-1">🔫 Mafiya Paneli</h3>
            <p className="text-[var(--text-muted)] text-xs font-bold">
              Hədəf: <span className={room.pendingTarget ? "text-red-500 font-black" : "text-[var(--text-main)]"}>
                {room.pendingTarget ? "Seçilib" : "Yoxdur"}
              </span>
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {alivePlayers.map(p => {
              const isSelected = room.pendingTarget === p.uid;
              return (
                <button 
                  key={p.uid}
                  onClick={() => handleTargetClick(p.uid)}
                  disabled={loading}
                  className={`relative p-4 rounded-xl border-2 transition-all font-black text-sm truncate ${
                    isSelected 
                      ? "border-red-500 bg-red-500 text-white shadow-lg shadow-red-500/30 scale-105" 
                      : "border-[var(--border-color)] bg-[var(--bg-main)] text-[var(--text-main)] hover:border-red-500/50"
                  }`}
                >
                  {p.nickname}
                </button>
              );
            })}
          </div>

          {player.isDon && (
            <button 
              onClick={handleDonConfirm}
              disabled={!room.pendingTarget || loading}
              className="w-full mt-6 py-4 rounded-xl font-black text-sm uppercase tracking-widest bg-red-600 text-white hover:bg-red-500 shadow-lg shadow-red-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "GÖZLƏYİN..." : "TƏSDİQLƏ (DON)"}
            </button>
          )}
        </div>
      );
    }

    // 💉 DOCTOR PANEL
    if (player.role === "HEKIM") {
      return (
        <div className="card-base p-6 border-2 border-emerald-500/50 bg-emerald-500/5 animate-fade">
          <div className="text-center mb-6">
            <h3 className="text-xl font-black text-emerald-500 uppercase tracking-widest mb-1">💉 Həkim Paneli</h3>
            <p className="text-[var(--text-muted)] text-xs font-bold">Kimi xilas edəcəksən?</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {alivePlayers.map(p => {
              const isSelected = room.saveTarget === p.uid;
              const isDisabled = p.uid === player.uid || p.uid === player.lastSavedTarget; // Cannot save self or same person twice
              return (
                <button 
                  key={p.uid}
                  onClick={() => handleTargetClick(p.uid)}
                  disabled={isDisabled || loading}
                  className={`relative p-4 rounded-xl border-2 transition-all font-black text-sm truncate ${
                    isSelected 
                      ? "border-emerald-500 bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 scale-105" 
                      : "border-[var(--border-color)] bg-[var(--bg-main)] text-[var(--text-main)] hover:border-emerald-500/50"
                  } ${isDisabled ? "opacity-30 cursor-not-allowed grayscale" : ""}`}
                >
                  {p.nickname}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    // 🕵️‍♂️ KOMISSAR PANEL
    if (player.role === "KOMISSAR") {
      return (
        <div className="card-base p-6 border-2 border-blue-500/50 bg-blue-500/5 animate-fade">
          <div className="text-center mb-6">
            <h3 className="text-xl font-black text-blue-500 uppercase tracking-widest mb-1">🕵️‍♂️ Komissar Paneli</h3>
            <p className="text-[var(--text-muted)] text-xs font-bold">Kimi yoxlayacaqsan?</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {alivePlayers.map(p => {
              const isSelected = room.investigationTarget === p.uid;
              const isDisabled = p.uid === player.uid; // Cannot check self
              return (
                <button 
                  key={p.uid}
                  onClick={() => handleTargetClick(p.uid)}
                  disabled={isDisabled || loading}
                  className={`relative p-4 rounded-xl border-2 transition-all font-black text-sm truncate ${
                    isSelected 
                      ? "border-blue-500 bg-blue-500 text-white shadow-lg shadow-blue-500/30 scale-105" 
                      : "border-[var(--border-color)] bg-[var(--bg-main)] text-[var(--text-main)] hover:border-blue-500/50"
                  } ${isDisabled ? "opacity-30 cursor-not-allowed grayscale" : ""}`}
                >
                  {p.nickname}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    // 😴 CITIZEN PANEL
    return (
      <div className="card-base p-8 border border-[var(--border-color)] text-center animate-fade">
        <div className="text-5xl mb-4">😴</div>
        <h3 className="text-xl font-black text-[var(--text-main)] uppercase tracking-widest mb-2">Şəhər Yatır</h3>
        <p className="text-[var(--text-muted)] text-sm font-bold">Siz Vətəndaşsınız. Gecənin bitməsini gözləyin.</p>
      </div>
    );
  }

  // ==========================================
  // VIEW: DAY DISCUSSION
  // ==========================================
  if (room.phase === "DAY_DISCUSSION") {
    return (
      <div className="card-base p-8 border border-[var(--primary)]/50 bg-[var(--primary)]/5 text-center animate-fade">
        <h3 className="text-xl font-black text-[var(--primary)] uppercase tracking-widest mb-2">☀️ Müzakirə Vaxtı</h3>
        <p className="text-[var(--text-main)] text-sm font-bold mb-2">Gecə nə baş verdi? Şübhəliləri tapın.</p>
        <p className="text-[var(--text-muted)] text-xs font-bold animate-pulse">Səsvermə tezliklə başlayacaq...</p>
      </div>
    );
  }

  return null;
};

export default ActionBoard;