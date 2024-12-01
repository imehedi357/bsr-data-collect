// import { initializeApp, getApps } from 'firebase/app';
// import { getStorage } from 'firebase/storage';
// import { getFirestore } from 'firebase/firestore';

// const firebaseConfig = {
//   apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'dummy-key',
//   authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'dummy-domain',
//   projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'dummy-project',
//   storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'dummy-bucket',
//   messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || 'dummy-sender',
//   appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || 'dummy-app-id'
// };

// // Initialize Firebase only on client side
// let firebase_app = typeof window !== 'undefined' && getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// export const db = typeof window !== 'undefined' ? getFirestore(firebase_app) : null;
// export const storage = typeof window !== 'undefined' ? getStorage(firebase_app) : null;
// export default firebase_app;
