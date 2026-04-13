import { useState, useEffect } from "react";
import { doc, collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "../firebase";

export const useRoom = (roomId) => {
  const [room, setRoom] = useState(null);
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!roomId) return;

    setLoading(true);

    // 1. Listen to the Room Document (Phase, Timer, etc.)
    const roomRef = doc(db, "rooms", roomId);
    const unsubRoom = onSnapshot(roomRef, (docSnap) => {
      if (docSnap.exists()) {
        setRoom({ id: docSnap.id, ...docSnap.data() });
      } else {
        setError("Otaq tapılmadı (Silinib və ya yoxdur).");
        setRoom(null);
      }
    }, (err) => {
      console.error("Room Listener Error:", err);
      setError("Otaq məlumatı alınmadı.");
    });

    // 2. Listen to the Players Subcollection (List of names)
    // We order them by 'joinedAt' so the list doesn't jump around
    const playersRef = collection(db, "rooms", roomId, "players");
    const q = query(playersRef, orderBy("joinedAt", "asc"));

    const unsubPlayers = onSnapshot(q, (snapshot) => {
      const playerList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setPlayers(playerList);
      setLoading(false);
    }, (err) => {
      console.error("Players Listener Error:", err);
    });

    // Cleanup: Stop listening when we leave the page
    return () => {
      unsubRoom();
      unsubPlayers();
    };
  }, [roomId]);

  return { room, players, loading, error };
};