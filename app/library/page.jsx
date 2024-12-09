"use client";
import { useAuth } from "@/context/AuthContext";
import { storage } from "@/firebase/config";
import { useStatusCheck } from "@/hooks/useStatusCheck";
import { format } from "date-fns";
import { getDownloadURL, getMetadata, listAll, ref } from "firebase/storage";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { HiDownload } from "react-icons/hi";
import Loader from "../components/Loader";

export default function LibraryPage() {
  useStatusCheck();
  const { user } = useAuth();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserFiles = async () => {
      if (!user) return;
      try {
        // Reference to recordings directory
        const recordingsRef = ref(storage, "recordings");
        // Fetch all files from the recordings directory
        const filesList = await listAll(recordingsRef);
        console.log("🚀 ~ fetchUserFiles ~ filesList:", filesList);
        console.log(
          "🚀 ~ fetchUserFiles ~ filesList:",
          filesList.items[0]._location.path_.includes(`-${user.uid}-`)
        );

        // Filter and process files for current user
        const filesData = await Promise.all(
          filesList.items
            .filter((item) => item._location.path_.includes(`${user.uid}-`)) // Filter files by user ID
            .map(async (item) => {
              console.log("🚀 ~ .map ~ item:", item);
              const url = await getDownloadURL(item);
              const metadata = await getMetadata(item);

              // Determine file type based on file extension
              const isAudio =
                item.name.toLowerCase().endsWith(".wav") ||
                item.name.toLowerCase().endsWith(".mp3") ||
                item.name.toLowerCase().endsWith(".m4a");

              return {
                name: item.name.split("-")[0], // Get original filename
                fullName: item.name,
                url,
                type: isAudio ? "audio" : "file",
                timestamp: metadata.timeCreated,
                size: metadata.size,
              };
            })
        );

        // Sort files by timestamp (newest first)
        setFiles(
          filesData.sort(
            (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
          )
        );
      } catch (error) {
        console.error("Error fetching files:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserFiles();
  }, [user]);

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-center mb-8 text-white">
          Your Library
        </h1>

        {files.length === 0 ? (
          <div className="text-center text-gray-300 mt-10">
            <p className="text-xl">No files uploaded yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {files.map((file, index) => (
              <motion.div
                key={file.url}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-gray-800 rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow border border-gray-700"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <span
                      className={`text-sm font-semibold px-3 py-1 rounded-full ${
                        file.type === "audio"
                          ? "bg-blue-900 text-blue-200"
                          : "bg-purple-900 text-purple-200"
                      }`}
                    >
                      {file.type === "audio" ? "Audio" : "File"}
                    </span>
                  </div>
                  <a
                    target="_blank"
                    href={file.url}
                    download
                    className="text-gray-400 hover:text-blue-400 transition-colors"
                  >
                    <HiDownload className="w-5 h-5" />
                  </a>
                </div>

                <h3 className="text-lg font-semibold text-gray-100 mb-2 truncate">
                  {file.name}
                </h3>

                <div className="text-sm text-gray-400">
                  <p>Size: {formatFileSize(file.size)}</p>
                  <p>
                    Uploaded: {format(new Date(file.timestamp), "MMM dd, yyyy")}
                  </p>
                </div>

                {file.type === "audio" && (
                  <audio controls className="w-full mt-4">
                    <source src={file.url} type="audio/wav" />
                    Your browser does not support the audio element.
                  </audio>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
