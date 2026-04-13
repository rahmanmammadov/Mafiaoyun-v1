import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { 
  onAuthStateChanged, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail,
  sendEmailVerification,
  GoogleAuthProvider,      // <-- ADDED FOR GOOGLE
  signInWithPopup          // <-- ADDED FOR GOOGLE
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        
        try {
          // Fetch the exact document matching this user's UID
          const docRef = doc(db, "users", currentUser.uid);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            // SUCCESS! 
            setUserProfile(docSnap.data());
          } else {
            // NEW: If they log in with Google but have no profile in the database,
            // flag them so we can redirect them to the setup screen.
            setUserProfile({ needsProfile: true, email: currentUser.email });
          }
        } catch (error) {
          console.error("Firestore Permission Error:", error);
          setUserProfile({ nickname: "Xəta (İcazə yoxdur)", email: currentUser.email });
        } finally {
          setLoading(false);
        }
      } else {
        setUser(null);
        setUserProfile(null);
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  // UPDATED: Now requires gender
  const signup = async (email, password, nickname, gender) => {
    // 1. Create User
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const newUser = userCredential.user;
    
    // 2. Save exactly to this user's UID, now including gender
    const profileData = {
      email: newUser.email,
      nickname: nickname,
      gender: gender, // <-- ADDED ('male' or 'female')
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, "users", newUser.uid), profileData);
    
    // 3. Force React to show the nickname instantly without waiting for another read
    setUserProfile(profileData);
    
    // 4. Send email safely
    try {
      await sendEmailVerification(newUser);
    } catch (error) {
      console.error("Email failed:", error);
    }
    
    return newUser;
  };

  // NEW: Trigger the Google Login Popup
  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    return signInWithPopup(auth, provider);
  };

  // NEW: Save profile for Google Users who are logging in for the first time
  const completeProfile = async (nickname, gender) => {
    if (!auth.currentUser) return;
    const profileData = {
      email: auth.currentUser.email,
      nickname,
      gender,
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, "users", auth.currentUser.uid), profileData);
    setUserProfile(profileData); // Instantly updates app state so they can enter the Home screen
  };

  const login = (email, password) => signInWithEmailAndPassword(auth, email, password);
  const logout = () => signOut(auth);
  const resetPassword = (email) => sendPasswordResetEmail(auth, email);
  
  const sendVerification = () => sendEmailVerification(auth.currentUser);

  // FIXED: Forces Firestore to recognize the new emailVerified status immediately
  const reloadUser = async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload(); 
      await auth.currentUser.getIdToken(true); 
      setUser({ ...auth.currentUser }); 
    }
  };

  // UPDATED: Export the two new Google functions so your components can use them
  const value = { 
    user, 
    userProfile, 
    signup, 
    login, 
    logout, 
    resetPassword, 
    sendVerification, 
    reloadUser,
    loginWithGoogle, // <-- ADDED
    completeProfile  // <-- ADDED
  };

  return (
    <AuthContext.Provider value={value}>
      {loading ? (
        <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
          <div className="text-white font-black tracking-[0.2em] uppercase animate-pulse text-sm">
            Sistem Yüklənir...
          </div>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
};