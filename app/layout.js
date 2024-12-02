"use client";

import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import Header from "./components/Header";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>Audio Data Collection</title>
        <meta
          name="description"
          content="ML Research Audio Data Collection Platform"
        />
      </head>
      <body className={inter.className} suppressHydrationWarning>
        <main className="min-h-screen overflow-hidden bg-gray-50">
          <Providers>
            <Header />
            {children}
          </Providers>
        </main>
        <Toaster />
      </body>
    </html>
  );
}
