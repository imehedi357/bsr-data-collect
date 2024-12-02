"use client";

import { motion } from "framer-motion";
// import { signIn } from 'next-auth/react';
import { useRouter } from "next/navigation";
import { BsTranslate } from "react-icons/bs";
import { FcGoogle } from "react-icons/fc";
import { HiMicrophone } from "react-icons/hi";
import { RiSoundModuleLine } from "react-icons/ri";

export default function Home() {
  const router = useRouter();
  const handleSignIn = () => {
    // signIn('google', { callbackUrl: '/record' });
    router.push("/record");
  };

  const features = [
    {
      icon: <HiMicrophone className="w-8 h-8 text-blue-500" />,
      title: "High-Quality Recording",
      description:
        "Record crystal-clear audio with our advanced recording system",
    },
    {
      icon: <BsTranslate className="w-8 h-8 text-purple-500" />,
      title: "Bangla Support",
      description:
        "Full support for Bangla language transcription and processing",
    },
    {
      icon: <RiSoundModuleLine className="w-8 h-8 text-indigo-500" />,
      title: "Audio Processing",
      description:
        "Advanced audio processing for optimal transcription results",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -right-1/2 w-full h-full bg-gradient-to-b from-blue-500/10 to-purple-500/10 rounded-full transform rotate-45" />
        <div className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-gradient-to-t from-indigo-500/10 to-pink-500/10 rounded-full transform -rotate-45" />
      </div>

      <div className="relative container mx-auto px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="max-w-4xl mx-auto text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">
              Welcome to the Bangla Transcription Data Collection
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Help us improve Bangla speech recognition by contributing your
              voice recordings
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="mt-12"
          >
            <button
              onClick={handleSignIn}
              className="group relative inline-flex items-center justify-center px-8 py-3 text-lg font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-full overflow-hidden shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
            >
              <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-blue-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-out" />
              <FcGoogle className="w-6 h-6 mr-3" />
              <span className="relative">Sign in with Google</span>
            </button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + index * 0.2 }}
              className="relative group"
            >
              <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur opacity-25 group-hover:opacity-75 transition duration-300" />
              <div className="relative p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl">
                <div className="flex items-center justify-center w-16 h-16 mb-6 rounded-full bg-gray-50 dark:bg-gray-700">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
