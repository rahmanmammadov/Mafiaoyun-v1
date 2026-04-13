import { useState, useEffect } from "react";
import { db } from "../firebase";
import { collection, query, where, orderBy, limit, onSnapshot } from "firebase/firestore";

export const usePublicRooms = () => {
  const [publicRooms, setPublicRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Optimized query: Only get the 10 newest waiting rooms
    const q = query(
      collection(db, "rooms"),
      where("visibility", "==", "public"),
      where("status", "==", "WAITING"),
      orderBy("createdAt", "desc"),
      limit(10) 
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPublicRooms(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return unsubscribe; // Cleans up memory automatically
  }, []);

  return { publicRooms, loading };
};