"use client";

import { useAuth } from "@/context/AuthContext";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { CgProfile } from "react-icons/cg";
import { FiLogOut } from "react-icons/fi";
import { HiMenu, HiMicrophone, HiX } from "react-icons/hi";

export default function Header() {
  const { logout, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      router.push("/");
    } catch (error) {
      console.error("Error logging out:", error);
      toast.error("Error logging out");
    }
  };

  const handleNavClick = () => {
    setIsMobileMenuOpen(false);
  };

  const handleRecordClick = (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to access the recording feature");
      return;
    }
    router.push("/record");
    handleNavClick();
  };

  const handleLibraryClick = (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to access the library feature");
      return;
    }
    router.push("/library");
    handleNavClick();
  };
  const handleTranscribeClick = (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to access the library feature");
      return;
    }
    router.push("/transcribe");
    handleNavClick();
  };

  const isActive = (path) => pathname === path;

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
                  onClick={handleRecordClick}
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
                  onClick={handleLibraryClick}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 transform hover:scale-105 ${
                    isActive("/library")
                      ? "bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-blue-600 dark:text-blue-400 shadow-lg"
                      : "text-gray-700 dark:text-gray-300 hover:bg-white/10"
                  }`}
                >
                  Library
                </Link>
                <Link
                  href="/transcribe"
                  onClick={handleTranscribeClick}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 transform hover:scale-105 ${
                    isActive("/transcribe")
                      ? "bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-blue-600 dark:text-blue-400 shadow-lg"
                      : "text-gray-700 dark:text-gray-300 hover:bg-white/10"
                  }`}
                >
                  Transcribe
                </Link>
              </div>
            </motion.div>

            {user && (
              <div className="flex items-center space-x-4">
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="transform hover:scale-105 transition-transform duration-200"
                  >
                    {user.photoURL && (
                      <Image
                        src={user.photoURL}
                        alt="Profile"
                        width={40}
                        height={40}
                        className="rounded-full border-2 border-blue-500/20"
                      />
                    )}
                  </button>

                  {isProfileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute right-0 mt-2 w-48 rounded-xl bg-white dark:bg-gray-800 shadow-lg ring-1 ring-black ring-opacity-5 backdrop-blur-lg backdrop-filter bg-opacity-90 dark:bg-opacity-90"
                    >
                      <div className="py-1">
                        <Link
                          href="/profile"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-blue-500/10 transition-colors duration-200"
                        >
                          <CgProfile className="mr-2 h-4 w-4" />
                          Profile
                        </Link>
                        <button
                          onClick={handleLogout}
                          className="flex w-full items-center px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors duration-200"
                        >
                          <FiLogOut className="mr-2 h-4 w-4" />
                          Logout
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            )}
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
                onClick={handleRecordClick}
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
              <Link
                href="/transcribe"
                onClick={handleNavClick}
                className={`block px-4 py-2 text-sm font-medium transition-all duration-300 ${
                  isActive("/transcribe")
                    ? "bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-blue-600 dark:text-blue-400"
                    : "text-gray-700 dark:text-gray-300 hover:bg-white/10"
                }`}
              >
                Transcribe
              </Link>
            </motion.div>
          )}
        </div>
      </motion.nav>
    </div>
  );
}
