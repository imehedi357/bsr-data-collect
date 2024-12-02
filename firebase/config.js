import { getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
const firebaseConfig = {
  apiKey: "AIzaSyCJnBXsBtlRrx3Edn1Ez_ZzbkWatxBjGtI",
  authDomain: "bsr-data-688d3.firebaseapp.com",
  projectId: "bsr-data-688d3",
  storageBucket: "bsr-data-688d3.firebasestorage.app",
  messagingSenderId: "675321202027",
  appId: "1:675321202027:web:6e8a7844e5930f5c71f82e",
  measurementId: "G-141BBYCPDX",
};

// Initialize Firebase only on client side
let firebase_app =
  typeof window !== "undefined" && getApps().length === 0
    ? initializeApp(firebaseConfig)
    : getApps()[0];

export const db =
  typeof window !== "undefined" ? getFirestore(firebase_app) : null;
export const storage =
  typeof window !== "undefined" ? getStorage(firebase_app) : null;
export const auth =
  typeof window !== "undefined" ? getAuth(firebase_app) : null;
export default firebase_app;
