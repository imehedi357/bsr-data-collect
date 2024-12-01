'use client';

import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import Header from "./components/Header";

const inter = Inter({ subsets: ["latin"] });


export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>Audio Data Collection</title>
        <meta name="description" content="ML Research Audio Data Collection Platform" />
      </head>
      <body className={inter.className} suppressHydrationWarning>
        <Providers>
          <main className="h-screen overflow-hidden bg-gray-50">
            <Header />
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
