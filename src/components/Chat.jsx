import React, { useState, useEffect, useRef } from "react";
import { db } from "../firebase";
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from "firebase/firestore";

const Chat = ({ roomId, user, currentPlayer, room }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef(null);

  // --- 1. GAME LOGIC: CHAT RESTRICTIONS ---
  let canChat = false;
  let restrictionReason = "";

  if (room?.phase === "WAITING") {
    canChat = true;
  } else if (!currentPlayer?.isAlive) {
    canChat = false;
    restrictionReason = "Ölülər danışa bilməz 👻";
  } else if (room?.phase === "NIGHT") {
    if (currentPlayer?.role === "MAFIA") {
      canChat = true; // Mafia can scheme at night
    } else {
      canChat = false;
      restrictionReason = "Gecədir... Səssizlik 🌙";
    }
  } else {
    canChat = true; // Day phases
  }

  // --- 2. FETCH & FILTER MESSAGES ---
  useEffect(() => {
    if (!roomId) return;

    const q = query(
      collection(db, "rooms", roomId, "messages"),
      orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedMessages = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      setMessages(fetchedMessages);
    });

    return unsubscribe;
  }, [roomId]);

  // Scroll to bottom smoothly when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // --- 3. SEND MESSAGE ---
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !canChat) return;

    // Determine message type (Secret Mafia Chat vs Public)
    const msgType = (room?.phase === "NIGHT" && currentPlayer?.role === "MAFIA") 
      ? "MAFIA_ONLY" 
      : "PUBLIC";

    try {
      await addDoc(collection(db, "rooms", roomId, "messages"), {
        text: newMessage,
        senderUid: user.uid,
        senderName: currentPlayer?.displayName || "Oyunçu",
        type: msgType,
        createdAt: serverTimestamp(),
      });
      setNewMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  // --- 4. RENDER FILTERED MESSAGES ---
  // Hide Mafia night chats from non-Mafia players
  const visibleMessages = messages.filter(msg => {
    if (msg.type === "MAFIA_ONLY") {
      return currentPlayer?.role === "MAFIA";
    }
    return true;
  });

  return (
    <div className="card-base flex flex-col h-[450px] md:h-[500px] w-full mt-8 relative overflow-hidden transition-all duration-500">
      
      {/* --- HEADER --- */}
      <div className="p-4 border-b border-[var(--border-color)] bg-[var(--bg-main)]/50 backdrop-blur-md flex justify-between items-center relative z-10">
        <div className="flex items-center gap-2">
          <span className="text-xl">💬</span>
          <h3 className="text-sm font-black tracking-widest text-[var(--primary)] uppercase">
            Canlı Çat
          </h3>
        </div>
        
        {/* Status Badge */}
        <div className={`text-[10px] font-bold px-3 py-1 rounded-full border border-[var(--border-color)] uppercase tracking-wider ${!canChat ? "bg-red-500/10 text-red-500" : "bg-[var(--bg-main)] text-[var(--text-muted)]"}`}>
          {canChat ? "Aktiv" : "Səssizlik"}
        </div>
      </div>

      {/* --- MESSAGES AREA --- */}
      <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-[var(--bg-card)]/40 scroll-smooth">
        {visibleMessages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center opacity-40 text-center animate-pulse">
            <span className="text-4xl mb-3 opacity-50">📭</span>
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
              Hələ mesaj yoxdur
            </p>
          </div>
        )}

        {visibleMessages.map((msg) => {
          const isMe = msg.senderUid === user.uid;
          const isMafiaSecret = msg.type === "MAFIA_ONLY";

          return (
            <div 
              key={msg.id} 
              className={`flex flex-col w-full animate-[fadeInUp_0.3s_ease-out] ${isMe ? "items-end" : "items-start"}`}
              style={{ animation: "fadeInUp 0.3s ease-out forwards" }}
            >
              {/* NICKNAME LABEL */}
              <div className="flex items-center gap-2 mb-1 px-1">
                <span className={`text-[10px] font-black uppercase tracking-widest ${isMe ? "text-[var(--primary)]" : "text-[var(--text-muted)]"}`}>
                  {isMe ? "Siz" : msg.senderName}
                </span>
                {isMafiaSecret && (
                  <span className="text-[8px] bg-red-500 text-white px-1.5 py-0.5 rounded font-bold tracking-widest uppercase">
                    Məxfi
                  </span>
                )}
              </div>

              {/* MESSAGE BUBBLE */}
              <div 
                className={`
                  max-w-[85%] md:max-w-[75%] px-4 py-3 text-sm md:text-base font-medium rounded-2xl shadow-md break-words relative transition-all duration-300
                  ${isMe 
                    ? "bg-[var(--primary)] text-white rounded-tr-sm" 
                    : "bg-[var(--bg-main)] border border-[var(--border-color)] text-[var(--text-main)] rounded-tl-sm"
                  }
                  ${isMafiaSecret ? "border-red-500/50 shadow-[0_0_10px_rgba(239,68,68,0.2)]" : ""}
                `}
              >
                {msg.text}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} className="h-1"></div>
      </div>

      {/* --- INPUT AREA --- */}
      <div className="p-4 bg-[var(--bg-main)]/50 backdrop-blur-md border-t border-[var(--border-color)] relative z-10">
        {!canChat ? (
          // RESTRICTED STATE
          <div className="w-full py-4 px-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-center text-[var(--text-muted)] font-bold text-sm tracking-wide opacity-70 flex items-center justify-center gap-2">
            <span>🔒</span> {restrictionReason}
          </div>
        ) : (
          // ACTIVE INPUT
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Mesaj yazın..."
              className="input-field py-3.5 text-sm md:text-base shadow-inner bg-[var(--bg-card)]"
            />
            <button 
              type="submit" 
              disabled={!newMessage.trim()}
              className="btn-primary w-auto px-6 py-3.5"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transform rotate-90" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            </button>
          </form>
        )}
      </div>

      {/* Inline Keyframe for smooth message entrance */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />
    </div>
  );
};

export default Chat;