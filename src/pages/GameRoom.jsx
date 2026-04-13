import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom"; 
import { useRoom } from "../hooks/useRoom";
import { useAuth } from "../contexts/AuthContext";
import { startGame, leaveRoom } from "../services/room"; 
import ActionBoard from "../components/ActionBoard";
import Timer from "../components/Timer"; 
import Chat from "../components/Chat";   
import ThemeSwitcher from "../components/ThemeSwitcher";
import { resolveNight, startVoting, resolveVotes, restartGame } from "../services/game"; 

const GameRoom = () => {
  const { roomId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate(); 
  const { room, players, loading, error } = useRoom(roomId);
  
  const [mafiaCount, setMafiaCount] = useState(1);
  const [nightDuration, setNightDuration] = useState(30);
  const [isLeaving, setIsLeaving] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false); 
  
  // NEW: State for automatic redirect countdown when room is deleted
  const [redirectCountdown, setRedirectCountdown] = useState(30);

  const isHost = user && room?.hostId === user.uid;
  const currentPlayer = players.find(p => p.uid === user?.uid);

  // --- ROOM DELETED / ERROR COUNTDOWN LOGIC ---
  useEffect(() => {
    // Trigger if the hook returns an error OR if the room vanishes after loading
    const isRoomLost = error || (!loading && !room);

    if (isRoomLost) {
      // When timer hits 0, auto-redirect
      if (redirectCountdown <= 0) {
        navigate("/", { replace: true });
        return;
      }

      // Run the timer every second
      const timer = setInterval(() => {
        setRedirectCountdown((prev) => prev - 1);
      }, 1000);

      // Clean up the interval on unmount to prevent memory leaks
      return () => clearInterval(timer);
    }
  }, [error, room, loading, redirectCountdown, navigate]);

  // Win Logic
  let winner = null;
  if (room && room.phase !== "WAITING") {
    const mafias = players.filter(p => p.isAlive && p.role === "MAFIA").length;
    const citizens = players.filter(p => p.isAlive && p.role !== "MAFIA").length;
    if (mafias === 0) winner = "CITIZENS_WIN";
    else if (mafias >= citizens) winner = "MAFIA_WIN";
  }

  // Timer Logic
  useEffect(() => {
    if (!room || !isHost || !room.timerEnd || winner) return;
    const checkTimer = setInterval(() => {
      const endTime = room.timerEnd.seconds ? room.timerEnd.seconds * 1000 : room.timerEnd;
      const timeLeft = endTime - Date.now();
      if (timeLeft <= 0) {
        clearInterval(checkTimer);
        if (room.phase === "NIGHT" && !room.nightResolved) resolveNight(roomId);
        else if (room.phase === "DAY_DISCUSSION") startVoting(roomId);
        else if (room.phase === "VOTING" && !room.voteResolved) resolveVotes(roomId);
      }
    }, 1000);
    return () => clearInterval(checkTimer);
  }, [room, isHost, roomId, winner]);

  // --- CUSTOM LEAVE ROOM HANDLERS ---
  const handleLeaveClick = () => {
    setShowLeaveModal(true); 
  };

  const confirmLeave = async () => {
    setShowLeaveModal(false);
    setIsLeaving(true);
    try {
      await leaveRoom(roomId, user.uid, isHost);
      navigate("/", { replace: true });
    } catch (err) {
      console.error(err);
      alert("Çıxış zamanı xəta baş verdi.");
      setIsLeaving(false);
    }
  };

  // --- EARLY RETURNS ---
  if (loading || isLeaving) return <div className="app-bg flex flex-col items-center justify-center min-h-screen"><div className="animate-spin text-4xl mb-4 text-[var(--primary)]">⏳</div><p className="font-bold text-[var(--text-main)]">Gözləyin...</p></div>;
  
  // --- PREMIUM "ROOM DELETED" SCREEN ---
  if (error || (!loading && !room)) {
    return (
      <div className="app-bg min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <ThemeSwitcher />
        
        {/* Subtle red background glow for the error state */}
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-red-500 rounded-full blur-[150px] opacity-10 animate-pulse pointer-events-none" />
        
        <div className="card-base p-8 md:p-10 max-w-sm w-full text-center border-red-500/30 border-2 shadow-2xl shadow-red-500/10 animate-fade relative z-10">
          <div className="text-6xl mb-6">🏚️</div>
          <h1 className="text-2xl font-black text-red-500 uppercase tracking-widest mb-2">Otaq Silinib</h1>
          
          <p className="text-[var(--text-muted)] text-sm font-bold mb-8">
            Bu otaq artıq mövcud deyil və ya host tərəfindən bağlanıb.
          </p>
          
          <div className="space-y-4">
            <button 
              onClick={() => navigate("/", { replace: true })}
              className="w-full py-4 rounded-xl font-black text-xs uppercase bg-red-500/10 text-red-500 border border-red-500/50 hover:bg-red-500 hover:text-white transition-all shadow-lg hover:scale-105 active:scale-95"
            >
              ƏSAS SƏHİFƏYƏ QAYIT
            </button>
            
            <p className="text-[10px] text-[var(--text-muted)] font-black uppercase tracking-widest opacity-60">
              Avtomatik yönləndirmə: <span className="text-[var(--text-main)] font-mono text-sm ml-1">{redirectCountdown}s</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // --- MAIN RENDER ---
  return (
    <div className="app-bg p-4 font-sans min-h-screen relative">
      <ThemeSwitcher />
      
      {/* --- CUSTOM LEAVE MODAL --- */}
      {showLeaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade">
          <div className="card-base p-6 md:p-8 max-w-sm w-full border border-[var(--border-color)] text-center shadow-2xl">
            <div className="text-4xl mb-4">🚪</div>
            <h3 className="text-xl font-black mb-2 text-[var(--text-main)]">
              {isHost ? "Otağı Bağla?" : "Çıxış Etmək?"}
            </h3>
            <p className="text-[var(--text-muted)] text-xs font-bold mb-8">
              {isHost 
                ? "Siz otaq sahibisiniz. Çıxsanız, otaq tamamilə silinəcək və hər kəs atılacaq." 
                : "Otaqdan çıxmaq istədiyinizə əminsiniz?"}
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setShowLeaveModal(false)}
                className="flex-1 py-3 rounded-xl font-black text-xs uppercase bg-[var(--bg-main)] border border-[var(--border-color)] hover:border-[var(--text-muted)] transition-colors text-[var(--text-main)]"
              >
                LƏĞV ET
              </button>
              <button 
                onClick={confirmLeave}
                className="flex-1 py-3 rounded-xl font-black text-xs uppercase bg-red-500/10 text-red-500 border border-red-500/50 hover:bg-red-500 hover:text-white transition-colors"
              >
                BƏLİ, {isHost ? "BAĞLA" : "ÇIX"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-2xl mx-auto space-y-6 mt-12 md:mt-16">
        
        {/* --- HEADER --- */}
        <header className="text-center relative">
          
          <button 
            onClick={handleLeaveClick} 
            className="absolute top-0 left-0 text-[10px] md:text-xs font-black uppercase tracking-widest border border-red-500/50 text-red-500 px-3 py-1.5 rounded bg-red-500/10 hover:bg-red-500 hover:text-white transition-colors"
          >
            {isHost ? "Otağı Bağla" : "Çıxış"}
          </button>

          <div className="inline-block px-4 py-1 card-base text-xs font-black tracking-widest uppercase mb-4 text-[var(--text-muted)] mt-8 md:mt-0">
            Otaq: <span className="text-[var(--primary)]">{roomId}</span>
          </div>

          {!winner && (
            <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-2 text-gradient">
              {room.phase === "WAITING" && "GÖZLƏMƏ ZALI"}
              {room.phase === "NIGHT" && "🌙 GECƏ"}
              {room.phase === "DAY_DISCUSSION" && "☀️ GÜNDÜZ"}
              {room.phase === "VOTING" && "🗳️ SƏSVERMƏ"}
            </h1>
          )}

          {winner && (
            <div className={`p-8 card-base mb-6 border-4 ${winner === "MAFIA_WIN" ? "border-red-500 text-red-500" : "border-emerald-500 text-emerald-500"}`}>
              <h2 className="text-3xl font-black uppercase tracking-tighter">
                {winner === "MAFIA_WIN" ? "🕵️‍♂️ MAFİYA QALİB GƏLDİ!" : "🏆 VƏTƏNDAŞLAR QALİB GƏLDİ!"}
              </h2>
              {isHost && (
                <button onClick={() => restartGame(roomId)} className="btn-primary mt-4">
                  🔄 YENİ OYUN
                </button>
              )}
            </div>
          )}

          {!winner && room.phase !== "WAITING" && room.timerEnd && (
             <div className="flex justify-center my-4">
               <div className="text-2xl font-black font-mono card-base px-6 py-2">
                 <Timer timerEnd={room.timerEnd} />
               </div>
             </div>
          )}
        </header>

        {/* --- ROLE CARD --- */}
        {room.phase !== "WAITING" && currentPlayer && !winner && (
          <div className="card-base p-6 relative overflow-hidden border-[var(--primary)] border-2">
            <p className="text-xs font-bold text-[var(--primary)] uppercase tracking-wider mb-1">Sizin Rolunuz</p>
            <h3 className="text-3xl font-black">
              {currentPlayer.role} {currentPlayer.isDon && "👑"}
            </h3>
          </div>
        )}

        {/* --- ACTION BOARD --- */}
        {!winner && (room.phase === "NIGHT" || room.phase === "VOTING" || room.phase === "DAY_DISCUSSION") && currentPlayer?.isAlive && (
          <ActionBoard roomId={roomId} player={currentPlayer} players={players} room={room} />
        )}

        {/* --- PLAYER LIST --- */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-widest opacity-50 ml-1">Oyunçular ({players.length})</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {players.map((player) => (
              <div 
                key={player.id}
                className={`
                  relative flex items-center gap-4 p-4 card-base
                  ${!player.isAlive ? "opacity-50 grayscale border-red-500" : ""}
                  ${player.uid === user?.uid ? "border-[var(--accent)]" : ""}
                `}
              >
                <div className="w-10 h-10 rounded bg-[var(--bg-main)] flex items-center justify-center font-black">
                  {player.nickname.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 font-bold">
                  {player.nickname} 
                  {player.uid === room.hostId && <span className="text-[10px] bg-[var(--primary)] text-white px-2 py-0.5 rounded ml-2">HOST</span>}
                </div>
                {!player.isAlive && <span>💀</span>}
              </div>
            ))}
          </div>
        </div>

        {/* --- HOST CONTROLS --- */}
        {isHost && room.phase === "WAITING" && !winner && (
          <div className="card-base p-6">
            <h3 className="text-lg font-black mb-6 flex items-center gap-2">⚙️ OYUN TƏNZİMLƏMƏLƏRİ</h3>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <select value={mafiaCount} onChange={(e) => setMafiaCount(Number(e.target.value))} className="input-field">
                <option value={1}>1 Mafiya</option>
                <option value={2}>2 Mafiya</option>
                <option value={3}>3 Mafiya</option>
              </select>
              <select value={nightDuration} onChange={(e) => setNightDuration(Number(e.target.value))} className="input-field">
                <option value={15}>15 Saniyə ⚡</option>
                <option value={30}>30 Saniyə ⏱️</option>
                <option value={60}>60 Saniyə 🐢</option>
              </select>
            </div>
            <button 
              className="btn-primary"
              disabled={players.length < 4}
              onClick={() => startGame(roomId, mafiaCount, nightDuration)}
            >
              {players.length < 4 ? `OYUNÇU GÖZLƏNİLİR (${players.length}/4)` : "OYUNU BAŞLAT 🚀"}
            </button>
          </div>
        )}
        
        {/* --- CHAT --- */}
        <Chat roomId={roomId} user={user} currentPlayer={currentPlayer} room={room} />
      </div>
    </div>
  );
};

export default GameRoom;