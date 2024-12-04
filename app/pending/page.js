"use client";

import { useAuth } from "@/context/AuthContext";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  HiOutlineClipboardCheck,
  HiOutlineClock,
  HiOutlineMail,
} from "react-icons/hi";

export default function PendingPage() {
  const router = useRouter();
  const { user } = useAuth();

  const steps = [
    {
      icon: (
        <HiOutlineClipboardCheck className="w-8 h-8 sm:w-10 sm:h-10 text-blue-500" />
      ),
      title: "Information Review",
      description: "Our team will review your submitted information",
    },
    {
      icon: (
        <HiOutlineMail className="w-8 h-8 sm:w-10 sm:h-10 text-purple-500" />
      ),
      title: "Email Notification",
      description: "You will receive an email notification once approved",
    },
    {
      icon: (
        <HiOutlineClock className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-500" />
      ),
      title: "Access Granted",
      description: "After approval, you can access all features",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -right-1/2 w-full h-full bg-gradient-to-b from-blue-500/10 to-purple-500/10 rounded-full transform rotate-45" />
        <div className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-gradient-to-t from-indigo-500/10 to-pink-500/10 rounded-full transform -rotate-45" />
      </div>

      <div className="relative container mx-auto px-4 py-8 sm:py-16 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl mx-auto"
        >
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 mb-3 sm:mb-4 px-4">
              Verification Pending
            </h2>
            <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 px-4">
              Your account is currently under review. We will notify you once
              the verification is complete.
            </p>
          </div>

          <div className="grid gap-4 sm:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 px-2 sm:px-0">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-4 sm:p-6 text-center transform transition-all duration-300 hover:scale-105"
              >
                <div className="flex justify-center mb-3 sm:mb-4">
                  {step.icon}
                </div>
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {step.title}
                </h3>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="mt-8 sm:mt-12 text-center px-4"
          >
            <button
              onClick={() => router.push("/")}
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 border border-transparent text-base sm:text-lg font-medium rounded-xl text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transform transition-all duration-200 hover:scale-105"
            >
              Return to Home
            </button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
