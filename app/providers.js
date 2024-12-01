'use client';

import { NextUIProvider } from '@nextui-org/react';
// import { AuthContextProvider } from '../context/AuthContext';
import { useRouter } from 'next/navigation';

export function Providers({ children }) {
  const router = useRouter();

  return (
    // <AuthContextProvider>
      <NextUIProvider navigate={router.push}>
        {children}
      </NextUIProvider>
    // </AuthContextProvider>
  );
}
