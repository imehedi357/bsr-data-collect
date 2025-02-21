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
  measurementId: "G-141BBYCPDX"
};

// Initialize Firebase
let firebase_app =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Initialize services
const auth = getAuth(firebase_app);
const db = getFirestore(firebase_app);
const storage = getStorage(firebase_app);

export { auth, db, firebase_app as default, storage };
