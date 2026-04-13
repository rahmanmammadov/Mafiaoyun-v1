import { signInAnonymously, onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase"; // Importing from your setup file

// 1. Log in without password
export const loginAnonymously = async () => {
  try {
    const userCredential = await signInAnonymously(auth);
    return userCredential.user;
  } catch (error) {
    console.error("Login Error:", error);
    throw error;
  }
};

// 2. Log out (mostly for testing)
export const logout = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Logout Error:", error);
  }
};

// 3. Listen for changes (Did they close the tab and come back?)
export const subscribeToAuthChanges = (callback) => {
  return onAuthStateChanged(auth, (user) => {
    callback(user);
  });
};