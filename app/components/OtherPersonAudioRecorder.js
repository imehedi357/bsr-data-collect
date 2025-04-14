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

export default function OtherPersonAudioRecorder() {
  const [recording, setRecording] = useState(false);
  const [paused, setPaused] = useState(false);
  const [audioURL, setAudioURL] = useState("");
  const [audioData, setAudioData] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [personInfo, setPersonInfo] = useState({
    age: "",
    gender: "",
    district: "",
  });
  const mediaRecorder = useRef(null);
  const timerRef = useRef(null);
  const chunks = useRef([]);
  const uploadTaskRef = useRef(null);
  const { user } = useAuth();

  const handlePersonInfoChange = (e) => {
    const { name, value } = e.target;
    setPersonInfo((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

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

  const validatePersonInfo = () => {
    const { age, gender, district } = personInfo;
    if (!age || !gender || !district) {
      toast.error("Please fill in all person details");
      return false;
    }
    if (isNaN(age) || parseInt(age) <= 0) {
      toast.error("Please enter a valid age");
      return false;
    }
    return true;
  };

  const uploadAudio = async () => {
    if (!audioData) return;
    if (!validatePersonInfo()) return;
    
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
        personInfo.age +
        "-" +
        personInfo.gender +
        "-" +
        personInfo.district +
        "-other"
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
              // Reset person info
              setPersonInfo({
                age: "",
                gender: "",
                district: "",
              });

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
      <div className="w-full max-w-md">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">
            Person Details
          </h3>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Age
              </label>
              <input
                type="number"
                name="age"
                value={personInfo.age}
                onChange={handlePersonInfoChange}
                placeholder="Enter age"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                disabled={recording || uploading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Gender
              </label>
              <select
                name="gender"
                value={personInfo.gender}
                onChange={handlePersonInfoChange}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                disabled={recording || uploading}
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                District
              </label>
              <select
                name="district"
                value={personInfo.district}
                onChange={handlePersonInfoChange}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                disabled={recording || uploading}
              >
                <option value="">Select district</option>
                <option value="Bagerhat">Bagerhat</option>
                <option value="Bandarban">Bandarban</option>
                <option value="Barguna">Barguna</option>
                <option value="Barishal">Barishal</option>
                <option value="Bhola">Bhola</option>
                <option value="Bogura">Bogura</option>
                <option value="Brahmanbaria">Brahmanbaria</option>
                <option value="Chandpur">Chandpur</option>
                <option value="Chapainawabganj">Chapainawabganj</option>
                <option value="Chattogram">Chattogram</option>
                <option value="Chuadanga">Chuadanga</option>
                <option value="Cumilla">Cumilla</option>
                <option value="Cox&apos;s Bazar">Cox&apos;s Bazar</option>
                <option value="Dhaka">Dhaka</option>
                <option value="Dinajpur">Dinajpur</option>
                <option value="Faridpur">Faridpur</option>
                <option value="Feni">Feni</option>
                <option value="Gaibandha">Gaibandha</option>
                <option value="Gazipur">Gazipur</option>
                <option value="Gopalganj">Gopalganj</option>
                <option value="Habiganj">Habiganj</option>
                <option value="Jamalpur">Jamalpur</option>
                <option value="Jashore">Jashore</option>
                <option value="Jhalokati">Jhalokati</option>
                <option value="Jhenaidah">Jhenaidah</option>
                <option value="Joypurhat">Joypurhat</option>
                <option value="Khagrachhari">Khagrachhari</option>
                <option value="Khulna">Khulna</option>
                <option value="Kishoreganj">Kishoreganj</option>
                <option value="Kurigram">Kurigram</option>
                <option value="Kushtia">Kushtia</option>
                <option value="Lakshmipur">Lakshmipur</option>
                <option value="Lalmonirhat">Lalmonirhat</option>
                <option value="Madaripur">Madaripur</option>
                <option value="Magura">Magura</option>
                <option value="Manikganj">Manikganj</option>
                <option value="Meherpur">Meherpur</option>
                <option value="Moulvibazar">Moulvibazar</option>
                <option value="Munshiganj">Munshiganj</option>
                <option value="Mymensingh">Mymensingh</option>
                <option value="Naogaon">Naogaon</option>
                <option value="Narail">Narail</option>
                <option value="Narayanganj">Narayanganj</option>
                <option value="Narsingdi">Narsingdi</option>
                <option value="Natore">Natore</option>
                <option value="Netrokona">Netrokona</option>
                <option value="Nilphamari">Nilphamari</option>
                <option value="Noakhali">Noakhali</option>
                <option value="Pabna">Pabna</option>
                <option value="Panchagarh">Panchagarh</option>
                <option value="Patuakhali">Patuakhali</option>
                <option value="Pirojpur">Pirojpur</option>
                <option value="Rajbari">Rajbari</option>
                <option value="Rajshahi">Rajshahi</option>
                <option value="Rangamati">Rangamati</option>
                <option value="Rangpur">Rangpur</option>
                <option value="Satkhira">Satkhira</option>
                <option value="Shariatpur">Shariatpur</option>
                <option value="Sherpur">Sherpur</option>
                <option value="Sirajganj">Sirajganj</option>
                <option value="Sunamganj">Sunamganj</option>
                <option value="Sylhet">Sylhet</option>
                <option value="Tangail">Tangail</option>
                <option value="Thakurgaon">Thakurgaon</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="relative w-48 h-48">
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-green-500 to-teal-500 rounded-full opacity-20 blur-xl"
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
              disabled={!personInfo.age || !personInfo.gender || !personInfo.district}
              className={`w-full h-full rounded-full bg-gradient-to-r ${
                !personInfo.age || !personInfo.gender || !personInfo.district
                  ? "from-gray-400 to-gray-500 cursor-not-allowed"
                  : "from-green-500 to-teal-500 cursor-pointer"
              } flex items-center justify-center shadow-lg group relative overflow-hidden`}
            >
              <div className="absolute inset-0.5 rounded-full bg-white dark:bg-gray-900 flex items-center justify-center group-hover:bg-opacity-95 transition-all duration-300">
                <FaMicrophone className={`w-12 h-12 ${
                  !personInfo.age || !personInfo.gender || !personInfo.district
                    ? "text-gray-500"
                    : "text-green-500"
                } group-hover:scale-110 transition-transform duration-300`} />
              </div>
            </button>
          ) : (
            <div className="w-full h-full rounded-full bg-gradient-to-r from-green-500 to-teal-500 p-0.5">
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
            ? "Fill in person details and click to start recording"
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
                    className="bg-green-600 h-2.5 rounded-full transition-all duration-300"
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
                className={`flex-1 flex items-center justify-center ${
                  uploading 
                    ? "bg-gray-400" 
                    : "bg-green-500 hover:bg-green-600"
                } text-white py-2 px-4 rounded-md disabled:bg-gray-400`}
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