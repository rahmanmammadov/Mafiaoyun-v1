// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// ⚠️ PASTE YOUR CONFIG OBJECT FROM THE FIREBASE CONSOLE HERE
const firebaseConfig = {

  apiKey: "AIzaSyAblZLS3KN3sArGXl5dkqve6lgX1Q3lwPU",

  authDomain: "mafia-game-az.firebaseapp.com",

  projectId: "mafia-game-az",

  storageBucket: "mafia-game-az.firebasestorage.app",

  messagingSenderId: "801026154441",

  appId: "1:801026154441:web:d28b9028a53e7fccd9d218"

};


// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export services for use in our 'services/' folder
export const db = getFirestore(app);
export const auth = getAuth(app);

console.log("🔥 Firebase Connected");