"use client";

// import { useAuth } from '../../context/AuthContext';
import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { HiMenu, HiMicrophone, HiX } from "react-icons/hi";

export default function Header() {
  // const { logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      // await logout();
      router.push("/");
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const isActive = (path) => pathname === path;

  const handleNavClick = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="w-full bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="sticky top-0 z-50 backdrop-blur-md bg-white/5"
      >
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-1/2 -right-1/2 w-full h-full bg-gradient-to-b from-blue-500/10 to-purple-500/10 rounded-full transform rotate-45" />
          <div className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-gradient-to-t from-indigo-500/10 to-pink-500/10 rounded-full transform -rotate-45" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="flex items-center space-x-4"
            >
              {/* Mobile menu button */}
              <div className="sm:hidden">
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="p-2 rounded-md text-gray-700 dark:text-gray-300 hover:bg-white/10 transition-colors duration-200"
                >
                  {isMobileMenuOpen ? (
                    <HiX className="w-6 h-6" />
                  ) : (
                    <HiMenu className="w-6 h-6" />
                  )}
                </button>
              </div>

              <Link href="/" className="flex items-center space-x-2 group">
                <HiMicrophone className="w-8 h-8 text-blue-500 transform group-hover:scale-110 transition-transform duration-200" />
                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                  Audio Studio
                </span>
              </Link>

              <div className="hidden sm:flex items-center space-x-2">
                <Link
                  href="/"
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 transform hover:scale-105 ${
                    isActive("/")
                      ? "bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-blue-600 dark:text-blue-400 shadow-lg"
                      : "text-gray-700 dark:text-gray-300 hover:bg-white/10"
                  }`}
                >
                  Home
                </Link>
                <Link
                  href="/record"
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 transform hover:scale-105 ${
                    isActive("/record")
                      ? "bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-blue-600 dark:text-blue-400 shadow-lg"
                      : "text-gray-700 dark:text-gray-300 hover:bg-white/10"
                  }`}
                >
                  Record
                </Link>
                <Link
                  href="/library"
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 transform hover:scale-105 ${
                    isActive("/library")
                      ? "bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-blue-600 dark:text-blue-400 shadow-lg"
                      : "text-gray-700 dark:text-gray-300 hover:bg-white/10"
                  }`}
                >
                  Library
                </Link>
              </div>
            </motion.div>

            <motion.button
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              onClick={handleLogout}
              className="group relative inline-flex items-center justify-center px-6 pt-1 pb-2 text-sm font-medium text-white bg-gradient-to-r from-red-500 to-rose-600 rounded-full overflow-hidden shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
            >
              <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-red-600 to-rose-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-out" />
              <span className="relative">Logout</span>
            </motion.button>
          </div>

          {/* Mobile menu */}
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="sm:hidden py-2 space-y-2"
            >
              <Link
                href="/"
                onClick={handleNavClick}
                className={`block px-4 py-2 text-sm font-medium transition-all duration-300 ${
                  isActive("/")
                    ? "bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-blue-600 dark:text-blue-400"
                    : "text-gray-700 dark:text-gray-300 hover:bg-white/10"
                }`}
              >
                Home
              </Link>
              <Link
                href="/record"
                onClick={handleNavClick}
                className={`block px-4 py-2 text-sm font-medium transition-all duration-300 ${
                  isActive("/record")
                    ? "bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-blue-600 dark:text-blue-400"
                    : "text-gray-700 dark:text-gray-300 hover:bg-white/10"
                }`}
              >
                Record
              </Link>
              <Link
                href="/library"
                onClick={handleNavClick}
                className={`block px-4 py-2 text-sm font-medium transition-all duration-300 ${
                  isActive("/library")
                    ? "bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-blue-600 dark:text-blue-400"
                    : "text-gray-700 dark:text-gray-300 hover:bg-white/10"
                }`}
              >
                Library
              </Link>
            </motion.div>
          )}
        </div>
      </motion.nav>
    </div>
  );
}
