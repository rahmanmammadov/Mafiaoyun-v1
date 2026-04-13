import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { createRoom, joinRoom } from "../services/room";
import ThemeSwitcher from "../components/ThemeSwitcher";
import { db } from "../firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";

const Home = () => {
  const { user, userProfile, logout } = useAuth();
  const navigate = useNavigate();
  
  const [roomIdInput, setRoomIdInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // NEW: State for Room Visibility and Public Rooms List
  const [visibility, setVisibility] = useState("public"); // 'public' or 'private'
  const [publicRooms, setPublicRooms] = useState([]);

  // NEW: Fetch active public rooms in real-time
  useEffect(() => {
    const q = query(
      collection(db, "rooms"),
      where("visibility", "==", "public"),
      where("status", "==", "WAITING")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const roomsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPublicRooms(roomsData);
    }, (err) => {
      console.error("Error fetching rooms:", err);
    });

    return unsubscribe;
  }, []);

  const handleCreate = async () => {
    setLoading(true);
    setError("");
    try {
      const nickname = userProfile?.nickname || "Oyunçu";
      // We now pass the 'visibility' state to createRoom
      const newRoomId = await createRoom(user.uid, nickname, visibility);
      navigate(`/room/${newRoomId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (targetRoomId) => {
    const code = targetRoomId || roomIdInput; // Accepts either click or typed code
    if (!code.trim()) return setError("Otaq kodunu daxil edin.");
    
    setLoading(true);
    setError("");
    try {
      const nickname = userProfile?.nickname || "Oyunçu";
      await joinRoom(code, user.uid, nickname);
      navigate(`/room/${code.toUpperCase()}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-bg min-h-screen flex flex-col relative overflow-hidden">
      <ThemeSwitcher />
      
      {/* Background Effects */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-[var(--primary)] rounded-full blur-[150px] opacity-20 animate-pulse pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-[var(--accent)] rounded-full blur-[150px] opacity-20 animate-pulse delay-1000 pointer-events-none" />

      <main className="flex-grow flex items-center justify-center p-4 relative z-10 w-full">
        <div className="w-full max-w-md space-y-6 animate-fade">
          
          {/* USER HEADER CARD */}
          <div className="card-base p-6 flex justify-between items-center transition-all duration-300">
            <div>
              <p className="text-[10px] text-[var(--text-muted)] font-bold uppercase">Xoş gəldin,</p>
              <p className="text-xl font-black text-gradient">{userProfile?.nickname || "Yüklənir..."}</p>
            </div>
            <button onClick={logout} className="text-xs font-bold bg-red-500/10 text-red-500 px-3 py-1.5 rounded hover:bg-red-500 hover:text-white transition-colors">
              Çıxış
            </button>
          </div>

          {/* NEW: ACTIVE PUBLIC ROOMS LOBBY */}
          <div className="card-base p-6">
            <h2 className="text-xs font-black tracking-widest uppercase text-[var(--text-muted)] mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              Açıq Otaqlar
            </h2>
            
            <div className="space-y-3 max-h-[220px] overflow-y-auto custom-scrollbar pr-2">
              {publicRooms.length === 0 ? (
                <div className="text-center py-6 text-[var(--text-muted)] text-xs font-bold border-2 border-dashed border-[var(--border-color)] rounded-xl opacity-70">
                  Hazırda açıq otaq yoxdur. İlk otağı sən yarat!
                </div>
              ) : (
                publicRooms.map((room) => (
                  <div key={room.id} className="flex justify-between items-center p-3 rounded-xl bg-[var(--bg-main)]/50 border border-[var(--border-color)] hover:border-[var(--primary)] transition-colors">
                    <div>
                      <p className="text-sm font-black text-[var(--primary)] uppercase tracking-widest">{room.id}</p>
                      <p className="text-[10px] font-bold text-[var(--text-muted)] mt-0.5">HOST: {room.hostNickname}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-bold ${room.playerCount >= 15 ? 'text-red-500' : 'text-[var(--text-main)]'}`}>
                        {room.playerCount} / 15
                      </span>
                      <button 
                        onClick={() => handleJoin(room.id)}
                        disabled={loading || room.playerCount >= 15}
                        className="text-[10px] font-black uppercase bg-[var(--text-main)] text-[var(--bg-main)] px-4 py-2 rounded shadow hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {room.playerCount >= 15 ? "DOLU" : "QOŞUL"}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* CREATE / JOIN ACTIONS */}
          <div className="card-base p-6 md:p-8 space-y-6">
            
            {/* Create Section */}
            <div>
              {/* NEW: Visibility Toggle */}
              <div className="flex bg-[var(--bg-main)] p-1 rounded-xl mb-4 border border-[var(--border-color)]">
                <button 
                  onClick={() => setVisibility("public")} 
                  className={`flex-1 text-xs font-black uppercase py-2.5 rounded-lg transition-all ${visibility === "public" ? "bg-[var(--primary)] text-white shadow-md" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"}`}
                >
                  🌍 Açıq
                </button>
                <button 
                  onClick={() => setVisibility("private")} 
                  className={`flex-1 text-xs font-black uppercase py-2.5 rounded-lg transition-all ${visibility === "private" ? "bg-[var(--primary)] text-white shadow-md" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"}`}
                >
                  🔒 Gizli
                </button>
              </div>

              <button onClick={handleCreate} disabled={loading} className="btn-primary w-full text-sm md:text-base py-4 rounded-xl">
                {loading ? <span className="animate-pulse">Yüklənir...</span> : <><span>✨</span> YENİ OTAQ YARAT</>}
              </button>
            </div>

            {/* Divider */}
            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-[var(--border-color)] opacity-50"></div>
              <span className="flex-shrink-0 mx-4 text-[var(--text-muted)] text-[10px] font-black uppercase tracking-widest opacity-70">Gizli koda qoşul</span>
              <div className="flex-grow border-t border-[var(--border-color)] opacity-50"></div>
            </div>

            {/* Join Section */}
            <div className="flex gap-2">
               <input 
                type="text" placeholder="KOD" maxLength={4}
                value={roomIdInput} onChange={(e) => setRoomIdInput(e.target.value.toUpperCase().slice(0, 4))}
                className="input-field text-center font-mono uppercase tracking-widest w-1/3 text-sm py-3"
              />
              <button 
                onClick={() => handleJoin()} 
                disabled={loading || !roomIdInput.trim()} 
                className="btn-primary w-2/3 py-3 bg-[var(--bg-card)] border-2 border-[var(--primary)] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white disabled:border-[var(--border-color)] disabled:text-[var(--text-muted)]"
              >
                {loading ? "..." : "QOŞUL 🚀"}
              </button>
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/50 rounded-lg flex items-center gap-2 animate-fade">
                <span className="text-lg">⚠️</span>
                <span className="text-red-500 font-bold text-xs">{error}</span>
              </div>
            )}
          </div>

        </div>
      </main>

      <footer className="w-full text-center py-6 relative z-10 bg-[var(--bg-main)]/80 backdrop-blur-md border-t border-[var(--border-color)] mt-auto">
        <p className="text-[var(--text-muted)] text-[10px] md:text-xs font-black uppercase tracking-[0.2em] opacity-60">© 2026 Built by Rahman M.</p>
      </footer>
    </div>
  );
};

export default Home;