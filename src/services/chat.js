import { 
  collection, 
  addDoc, 
  serverTimestamp, 
  query, 
  orderBy, 
  onSnapshot,
  limit
} from "firebase/firestore";
import { db } from "../firebase";

// 1. SEND MESSAGE
export const sendMessage = async (roomId, user, text) => {
  if (!text.trim()) return; // Don't send empty messages

  const messagesRef = collection(db, "rooms", roomId, "messages");
  
  await addDoc(messagesRef, {
    text: text.trim(),
    senderUid: user.uid,
    senderName: user.displayName || "Anonim",
    createdAt: serverTimestamp()
  });
};

// 2. LISTEN TO MESSAGES
export const subscribeToMessages = (roomId, callback) => {
  const messagesRef = collection(db, "rooms", roomId, "messages");
  
  // Get last 50 messages, ordered by time
  const q = query(
    messagesRef, 
    orderBy("createdAt", "asc"), 
    limit(50)
  );

  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    callback(messages);
  });
};