import { db } from "../firebase";
import { 
  doc, 
  runTransaction, 
  collection, 
  serverTimestamp,
  getDocs,
  writeBatch,
  deleteDoc
} from "firebase/firestore";
import { 
  INITIAL_ROOM_STATE, 
  INITIAL_PLAYER_STATE, 
  PHASES, 
  GAME_CONFIG,
  ROLES
} from "../utils/constants";

// --- HELPER: Generate 4-Character ID ---
const generateRoomId = () => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < 4; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

/**
 * 1. CREATE ROOM (Transactional with Short ID)
 */
export const createRoom = async (hostUid, hostNickname, visibility = "public") => {
  const roomId = generateRoomId();
  const roomRef = doc(db, "rooms", roomId);

  try {
    await runTransaction(db, async (transaction) => {
      const roomSnap = await transaction.get(roomRef);
      if (roomSnap.exists()) {
        throw new Error("Kod toqquşması. Yenidən cəhd edin.");
      }

      // ROOM SCHEMA UPDATE: Added visibility, hostNickname, and playerCount
      transaction.set(roomRef, {
        ...INITIAL_ROOM_STATE,
        hostId: hostUid,
        hostNickname: hostNickname || "Host",
        visibility: visibility,               
        playerCount: 1,                       
        createdAt: serverTimestamp(),
        status: "WAITING",
        phase: PHASES.WAITING,
        timer: 0
      });

      const playerRef = doc(db, "rooms", roomId, "players", hostUid);
      
      // PLAYER SCHEMA UPDATE
      transaction.set(playerRef, {
        ...INITIAL_PLAYER_STATE,
        uid: hostUid,
        nickname: hostNickname || "Host",
        joinedAt: serverTimestamp(),
        roomId: roomId
      });
    });

    return roomId;
  } catch (error) {
    console.error("Create Room Failed:", error);
    throw error;
  }
};

/**
 * 2. JOIN ROOM (Bulletproof Transaction)
 */
export const joinRoom = async (roomId, userUid, userNickname) => {
  const cleanRoomId = roomId.toUpperCase();
  const roomRef = doc(db, "rooms", cleanRoomId);
  const playerRef = doc(db, "rooms", cleanRoomId, "players", userUid);

  try {
    await runTransaction(db, async (transaction) => {
      const roomSnap = await transaction.get(roomRef);
      if (!roomSnap.exists()) {
        throw new Error("Otaq tapılmadı (Kod səhvdir).");
      }

      const roomData = roomSnap.data();

      if (roomData.status !== "WAITING") { 
        throw new Error("Oyun artıq başlayıb!");
      }

      const playerSnap = await transaction.get(playerRef);

      // SCENARIO A: Player is already in the room. Just update presence.
      if (playerSnap.exists()) {
        transaction.update(playerRef, {
          nickname: userNickname,
          lastSeen: serverTimestamp()
        });
        return;
      }

      // SCENARIO B: New player joining. Check limits safely.
      if (roomData.playerCount >= 15) { 
        throw new Error("Otaq doludur (Max 15).");
      }

      // 1. Add player to subcollection
      transaction.set(playerRef, {
        ...INITIAL_PLAYER_STATE,
        uid: userUid,
        nickname: userNickname || "Oyunçu", 
        joinedAt: serverTimestamp(),
        roomId: cleanRoomId
      });

      // 2. Increment room playerCount safely
      transaction.update(roomRef, { 
        playerCount: roomData.playerCount + 1 
      });
    });

    return true;
  } catch (error) {
    console.error("Join Failed:", error);
    throw error;
  }
};

/**
 * 3. START GAME 
 */
export const startGame = async (roomId, mafiaCount, nightDuration = 30) => {
  const roomRef = doc(db, "rooms", roomId);
  const playersRef = collection(db, "rooms", roomId, "players");

  try {
    const snapshot = await getDocs(playersRef);
    if (snapshot.empty) throw new Error("Oyunçu yoxdur!");
    
    const players = snapshot.docs.map(d => d.id);
    const totalPlayers = players.length;

    if (totalPlayers < 4) throw new Error("Ən azı 4 oyunçu lazımdır.");
    if (mafiaCount >= totalPlayers / 2) throw new Error("Mafiya sayı çoxdur.");

    for (let i = players.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [players[i], players[j]] = [players[j], players[i]];
    }

    const roleAssignments = {};
    let donUid = null;

    const mafiaUids = [];
    for (let i = 0; i < mafiaCount; i++) {
      const uid = players[i];
      roleAssignments[uid] = ROLES.MAFIA;
      mafiaUids.push(uid);
    }
    
    const donIndex = Math.floor(Math.random() * mafiaUids.length);
    donUid = mafiaUids[donIndex];

    const komissarUid = players[mafiaCount];
    roleAssignments[komissarUid] = ROLES.KOMISSAR;

    const hekimUid = players[mafiaCount + 1];
    roleAssignments[hekimUid] = ROLES.HEKIM;

    for (let i = mafiaCount + 2; i < totalPlayers; i++) {
      roleAssignments[players[i]] = ROLES.VETENDAS;
    }

    const batch = writeBatch(db);

    batch.update(roomRef, {
      status: "STARTED",
      phase: PHASES.NIGHT,
      nightNumber: 1,
      mafiaCount: mafiaCount,
      nightDuration: nightDuration, 
      timerEnd: new Date(Date.now() + nightDuration * 1000), 
      nightResolved: false,
      voteResolved: false,
      donConfirmed: false,
      pendingTarget: null,
      investigationTarget: null,
      saveTarget: null
    });

    players.forEach(uid => {
      const pRef = doc(db, "rooms", roomId, "players", uid);
      batch.update(pRef, {
        role: roleAssignments[uid],
        isDon: uid === donUid,
        isAlive: true,
        voteTarget: null,
        lastSavedTarget: null
      });
    });

    await batch.commit();

  } catch (error) {
    console.error("Start Game Failed:", error);
    throw error;
  }
};

/**
 * 4. LEAVE OR DESTROY ROOM (Bulletproof Transaction)
 */
export const leaveRoom = async (roomId, userId, isHost) => {
  const roomRef = doc(db, "rooms", roomId);

  try {
    if (!isHost) {
      const playerRef = doc(db, "rooms", roomId, "players", userId);

      await runTransaction(db, async (transaction) => {
        // 1. ALL READS FIRST (Strict Firestore requirement)
        const playerSnap = await transaction.get(playerRef);
        const roomSnap = await transaction.get(roomRef);
        
        // 2. ALL WRITES SECOND
        if (playerSnap.exists()) {
          transaction.delete(playerRef); 
          
          if (roomSnap.exists()) {
            const currentCount = roomSnap.data().playerCount || 0;
            transaction.update(roomRef, { playerCount: Math.max(0, currentCount - 1) });
          }
        }
      });
      return;
    }

    // 2. HOST: Destroy the entire room and all subcollections
    const batch = writeBatch(db);

    const playersSnap = await getDocs(collection(db, "rooms", roomId, "players"));
    playersSnap.forEach((docSnap) => batch.delete(docSnap.ref));

    const msgsSnap = await getDocs(collection(db, "rooms", roomId, "messages"));
    msgsSnap.forEach((docSnap) => batch.delete(docSnap.ref));

    batch.delete(roomRef);
    await batch.commit();

  } catch (error) {
    console.error("Leave Room Error:", error);
    throw error;
  }
};