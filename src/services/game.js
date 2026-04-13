import { 
  doc, 
  updateDoc, 
  runTransaction, 
  collection, 
  getDocs,
  increment 
} from "firebase/firestore";
import { db } from "../firebase";

/**
 * 1. SUBMIT NIGHT ACTION
 */
export const submitNightAction = async (roomId, role, targetUid) => {
  const roomRef = doc(db, "rooms", roomId);
  
  let updateData = {};
  switch (role) {
    case "MAFIA":
      updateData = { pendingTarget: targetUid };
      break;
    case "KOMISSAR":
      updateData = { investigationTarget: targetUid };
      break;
    case "HEKIM":
      updateData = { saveTarget: targetUid };
      break;
    default:
      throw new Error("Invalid Role for night action");
  }

  await updateDoc(roomRef, updateData);
};

/**
 * 2. DON CONFIRMATION
 */
export const confirmDon = async (roomId) => {
  const roomRef = doc(db, "rooms", roomId);
  await updateDoc(roomRef, {
    donConfirmed: true
  });
};

/**
 * 3. RESOLVE NIGHT (Fixed Transaction)
 */
export const resolveNight = async (roomId) => {
  const roomRef = doc(db, "rooms", roomId);

  try {
    await runTransaction(db, async (transaction) => {
      // 1. ALL READS
      const roomSnap = await transaction.get(roomRef);
      if (!roomSnap.exists()) throw new Error("Room not found");
      const room = roomSnap.data();

      // Lock check
      if (room.phase !== "NIGHT" || room.nightResolved) return;

      const victimUid = room.pendingTarget;
      const saviorUid = room.saveTarget;
      let elimination = null; 

      if (victimUid && saviorUid !== victimUid) {
        elimination = victimUid; 
      }

      // If someone is dying, we MUST read their document before we can update it in the transaction
      let victimRef = null;
      let victimSnap = null;
      if (elimination) {
        victimRef = doc(db, "rooms", roomId, "players", elimination);
        victimSnap = await transaction.get(victimRef);
      }

      // 2. ALL WRITES
      if (elimination && victimSnap && victimSnap.exists()) {
        transaction.update(victimRef, { 
          isAlive: false
          // Note: Better not to change role to "DEAD" so UI can still show "Dead Doctor", etc.
        });
      }

      transaction.update(roomRef, {
        phase: "DAY_DISCUSSION",
        nightResolved: true,
        donConfirmed: false,
        lastEliminated: elimination || "Heç kim", 
        pendingTarget: null,
        investigationTarget: null,
        saveTarget: null,
        timerEnd: new Date(Date.now() + 60 * 1000) // Day is always 60s
      });
    });
  } catch (error) {
    console.error("Resolution Error:", error);
  }
};

/**
 * 4. START VOTING
 */
export const startVoting = async (roomId) => {
  const roomRef = doc(db, "rooms", roomId);
  await updateDoc(roomRef, {
    phase: "VOTING",
    timerEnd: new Date(Date.now() + 30 * 1000) // Voting is always 30s
  });
};

/**
 * 5. SUBMIT VOTE
 */
export const submitVote = async (roomId, voterUid, targetUid) => {
  const playerRef = doc(db, "rooms", roomId, "players", voterUid);
  await updateDoc(playerRef, {
    voteTarget: targetUid
  });
};

/**
 * 6. RESOLVE VOTES (Fixed Transaction)
 */
export const resolveVotes = async (roomId) => {
  const roomRef = doc(db, "rooms", roomId);
  const playersRef = collection(db, "rooms", roomId, "players");

  try {
    await runTransaction(db, async (transaction) => {
      // 1. ALL READS
      const roomSnap = await transaction.get(roomRef);
      if (!roomSnap.exists()) throw new Error("Room missing");
      const room = roomSnap.data();

      // Lock check
      if (room.phase !== "VOTING" || room.voteResolved) return;

      // We must get all players FIRST
      const playersSnap = await getDocs(playersRef);
      const players = playersSnap.docs.map(doc => ({ id: doc.id, ref: doc.ref, data: doc.data() }));
      
      const votes = {}; 
      players.forEach(p => {
        if (p.data.isAlive && p.data.voteTarget) {
          votes[p.data.voteTarget] = (votes[p.data.voteTarget] || 0) + 1;
        }
      });

      let maxVotes = 0;
      let candidate = null;
      let isTie = false;

      Object.entries(votes).forEach(([uid, count]) => {
        if (count > maxVotes) {
          maxVotes = count;
          candidate = uid;
          isTie = false;
        } else if (count === maxVotes) {
          isTie = true;
        }
      });

      let eliminated = null;
      if (maxVotes >= 2 && !isTie && candidate) {
        eliminated = candidate;
      }

      // If someone is eliminated, read their doc
      let victimRef = null;
      if (eliminated) {
        victimRef = doc(db, "rooms", roomId, "players", eliminated);
        await transaction.get(victimRef); // Read before write!
      }

      // 2. ALL WRITES
      if (eliminated && victimRef) {
        transaction.update(victimRef, { 
          isAlive: false 
        });
      }

      const duration = room.nightDuration || 30; 

      transaction.update(roomRef, {
        phase: "NIGHT",
        voteResolved: true, 
        nightResolved: false, 
        donConfirmed: false,
        timerEnd: new Date(Date.now() + duration * 1000), 
        lastEliminated: eliminated || "Heç kim",
        nightNumber: increment(1)
      });

      players.forEach(p => {
        transaction.update(p.ref, { voteTarget: null });
      });
    });
  } catch (err) {
    console.error("Vote Error:", err);
  }
};

/**
 * 7. RESTART GAME
 */
export const restartGame = async (roomId) => {
  const roomRef = doc(db, "rooms", roomId);
  const playersRef = collection(db, "rooms", roomId, "players");
  
  // Normal batch writes are fine here since we aren't relying on previous state math
  const playersSnap = await getDocs(playersRef);
  
  await runTransaction(db, async (transaction) => {
      // 1. READS
      await transaction.get(roomRef);
      // (Assuming getDocs above was enough for players, though strict rules prefer get() in transaction)

      // 2. WRITES
      transaction.update(roomRef, {
        phase: "WAITING",
        status: "WAITING", // Crucial so it shows back up in the lobby!
        nightNumber: 0,
        nightResolved: false,
        voteResolved: false,
        donConfirmed: false,
        pendingTarget: null,
        investigationTarget: null,
        saveTarget: null,
        lastEliminated: null,
        winner: null, 
        timerEnd: null
      });

      playersSnap.docs.forEach(docSnap => {
         transaction.update(docSnap.ref, {
            role: null,
            isAlive: true,
            isDon: false,
            voteTarget: null,
            lastSavedTarget: null
         });
      });
  });
};