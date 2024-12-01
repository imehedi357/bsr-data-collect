// 'use client';
// import { createContext, useContext, useEffect, useState } from 'react';
// import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
// import { auth } from '../firebase/config';
// import { useRouter } from 'next/navigation';

// const AuthContext = createContext({});

// export const useAuth = () => useContext(AuthContext);

// export const AuthContextProvider = ({ children }) => {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const unsubscribe = onAuthStateChanged(auth, (user) => {
//       if (user) {
//         setUser({
//           uid: user.uid,
//           email: user.email,
//           displayName: user.displayName,
//           photoURL: user.photoURL,
//         });
//       } else {
//         setUser(null);
//       }
//       setLoading(false);
//     });

//     return () => unsubscribe();
//   }, []);

//   const googleSignIn = async () => {
//     const provider = new GoogleAuthProvider();
//     try {
//       const result = await signInWithPopup(auth, provider);
//       return result;
//     } catch (error) {
//       console.error('Error signing in with Google:', error);
//       throw error;
//     }
//   };
//   const router = useRouter();
//   const logout = async () => {
//     // setUser(null);
//     // await signOut(auth);
//     router.push('/');
//   };

//   return (
//     <AuthContext.Provider value={{ user, googleSignIn, logout }}>
//       {!loading && children}
//     </AuthContext.Provider>
//   );
// };
