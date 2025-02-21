"use client";

import { useAuth } from "@/context/AuthContext";
import { db, storage } from "@/firebase/config";
import { doc, increment, updateDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { motion } from "framer-motion";
import { useRef, useState } from "react";
import { toast } from "react-hot-toast";
import {
  FaMicrophone,
  FaPause,
  FaPlay,
  FaSave,
  FaStop,
  FaTrash,
} from "react-icons/fa";
import { MdCancel } from "react-icons/md";
import { v4 } from "uuid";


// Hello testing just for deployment
export default function AudioRecorder() {
  const [recording, setRecording] = useState(false);
  const [paused, setPaused] = useState(false);
  const [audioURL, setAudioURL] = useState("");
  const [audioData, setAudioData] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const mediaRecorder = useRef(null);
  const timerRef = useRef(null);
  const chunks = useRef([]);
  const uploadTaskRef = useRef(null);
  const { user } = useAuth();

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);

      mediaRecorder.current.ondataavailable = (e) => {
        chunks.current.push(e.data);
      };

      mediaRecorder.current.onstop = () => {
        const blob = new Blob(chunks.current, { type: "audio/wav" });
        const url = URL.createObjectURL(blob);
        setAudioURL(url);
        setAudioData(blob);
        chunks.current = [];
      };

      mediaRecorder.current.start();
      setRecording(true);
      setPaused(false);
      setRecordingTime(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Error accessing microphone:", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && recording) {
      mediaRecorder.current.stop();
      mediaRecorder.current.stream.getTracks().forEach((track) => track.stop());
      setRecording(false);
      setPaused(false);
      clearInterval(timerRef.current);
    }
  };

  const pauseRecording = () => {
    if (mediaRecorder.current && recording) {
      mediaRecorder.current.pause();
      setPaused(true);
      clearInterval(timerRef.current);
    }
  };

  const resumeRecording = () => {
    if (mediaRecorder.current && recording) {
      mediaRecorder.current.resume();
      setPaused(false);
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const cancelUpload = () => {
    if (uploadTaskRef.current) {
      uploadTaskRef.current.cancel();
      uploadTaskRef.current = null;
      setUploadProgress(0);
      setUploading(false);
      toast.success("Upload cancelled");
    }
  };

  const uploadAudio = async () => {
    if (!audioData) return;
    let userInfo = localStorage.getItem("userInfo");
    if (!userInfo) {
      toast.error("User not found");
      return;
    }
    userInfo = JSON.parse(userInfo);
    setUploading(true);
    try {
      // Create a File object from the audio data
      const audioFile = new File([audioData], `recording_${Date.now()}.wav`, {
        type: "audio/wav",
      });

      const date = new Date();
      const day = date.getDate();
      const month = date.getMonth() + 1;
      const year = date.getFullYear();

      const filename = `${
        user.uid +
        "-" +
        day +
        "$" +
        month +
        "$" +
        year +
        "-" +
        userInfo.age +
        "-" +
        userInfo.gender +
        "-" +
        userInfo.district
      }-${v4()}.wav`;
      const storageRef = ref(storage, `recordings/${filename}`);
      const uploadTask = uploadBytesResumable(storageRef, audioFile);

      // Store upload task for potential cancellation
      uploadTaskRef.current = uploadTask;

      // Set up progress monitoring
      await new Promise((resolve, reject) => {
        uploadTask.on(
          "state_changed",
          (snapshot) => {
            const progress =
              (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setUploadProgress(progress);
          },
          (error) => {
            console.error("Error uploading audio:", error);
            toast.error("Error uploading audio");
            reject(error);
          },
          async () => {
            try {
              await getDownloadURL(uploadTask.snapshot.ref);
              toast.success("Audio uploaded successfully");
              // Clear all states after successful upload
              setAudioURL("");
              setAudioData(null);
              setUploadProgress(0);
              setUploading(false);
              setRecordingTime(0);
              uploadTaskRef.current = null;

              // Increment totalUploads for the user
              const userRef = doc(db, "users", user.uid);
              await updateDoc(userRef, {
                totalUploads: increment(1),
              });

              resolve();
            } catch (error) {
              console.error("Error getting download URL:", error);
              toast.error("Error uploading audio");
              reject(error);
            }
          }
        );
      });
    } catch (error) {
      console.error("Error uploading audio:", error);
      toast.error("Error uploading audio");
      setUploading(false);
      setUploadProgress(0);
      uploadTaskRef.current = null;
    }
  };

  return (
    <div className="flex flex-col items-center space-y-8">
      <div className="relative w-48 h-48">
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full opacity-20 blur-xl"
          animate={
            recording
              ? {
                  scale: [1, 1.2, 1],
                  opacity: [0.2, 0.3, 0.2],
                }
              : {}
          }
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="relative w-full h-full flex items-center justify-center"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {!recording ? (
            <button
              onClick={startRecording}
              className="w-full h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center shadow-lg group relative overflow-hidden"
            >
              <div className="absolute inset-0.5 rounded-full bg-white dark:bg-gray-900 flex items-center justify-center group-hover:bg-opacity-95 transition-all duration-300">
                <FaMicrophone className="w-12 h-12 text-blue-500 group-hover:scale-110 transition-transform duration-300" />
              </div>
            </button>
          ) : (
            <div className="w-full h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 p-0.5">
              <div className="w-full h-full rounded-full bg-white dark:bg-gray-900 flex items-center justify-center space-x-4">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={stopRecording}
                  className="w-12 h-12 rounded-full bg-red-500 flex items-center justify-center shadow-lg"
                >
                  <FaStop className="w-5 h-5 text-white" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={paused ? resumeRecording : pauseRecording}
                  className="w-12 h-12 rounded-full bg-yellow-500 flex items-center justify-center shadow-lg"
                >
                  {paused ? (
                    <FaPlay className="w-5 h-5 text-white ml-1" />
                  ) : (
                    <FaPause className="w-5 h-5 text-white" />
                  )}
                </motion.button>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      <div className="text-center">
        <p className="text-2xl font-bold text-gray-900 dark:text-white">
          {formatTime(recordingTime)}
        </p>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
          {!recording
            ? "Click to start recording"
            : paused
            ? "Recording paused"
            : "Recording in progress..."}
        </p>
      </div>

      {audioURL && (
        <div className="mt-4 w-full max-w-sm">
          <div className="flex flex-col gap-4">
            <audio src={audioURL} controls className="w-full" />
            {uploadProgress > 0 && (
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-gray-200 rounded-full h-2.5 dark:bg-gray-600">
                  <div
                    className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                    style={{ width: `${Math.round(uploadProgress)}%` }}
                  ></div>
                </div>
                {uploading && (
                  <button
                    onClick={cancelUpload}
                    className="text-red-500 hover:text-red-700"
                    title="Cancel Upload"
                  >
                    <MdCancel className="w-6 h-6" />
                  </button>
                )}
              </div>
            )}
            <div className="flex gap-4">
              <button
                className="flex-1 flex items-center justify-center bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-md disabled:bg-gray-400"
                onClick={uploadAudio}
                disabled={uploading}
              >
                <FaSave className="mr-2" />
                {uploading ? "Uploading..." : "Save"}
              </button>
              <button
                className="flex-1 flex items-center justify-center bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-md"
                onClick={
                  uploading
                    ? cancelUpload
                    : () => {
                        setAudioURL("");
                        setAudioData(null);
                        setRecordingTime(0);
                        setUploadProgress(0);
                      }
                }
              >
                {uploading ? (
                  <MdCancel className="mr-2" />
                ) : (
                  <FaTrash className="mr-2" />
                )}
                {uploading ? "Cancel" : "Discard"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
