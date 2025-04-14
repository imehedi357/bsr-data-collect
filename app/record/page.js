"use client";

import { useAuth } from "@/context/AuthContext";
import { db, storage } from "@/firebase/config";
import { useStatusCheck } from "@/hooks/useStatusCheck";
import { Card, CardBody, Tab, Tabs } from "@nextui-org/react";
import { addDoc, collection } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import AudioRecorder from "../components/AudioRecorder";
import FileUploader from "../components/FileUploader";
import OtherPersonAudioRecorder from "../components/OtherPersonAudioRecorder";
import { FaMicrophone, FaUsers } from "react-icons/fa";

export default function RecordPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("personal");
  const [recording, setRecording] = useState(false);
  const [paused, setPaused] = useState(false);
  const [audioURL, setAudioURL] = useState("");
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [audioChunks, setAudioChunks] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const { user } = useAuth();

  // Check user status and handle redirects
  useStatusCheck();

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setAudioURL(url);
      };

      setMediaRecorder(recorder);
      setAudioChunks(chunks);
      recorder.start();
      setRecording(true);
      setPaused(false);
    } catch (error) {
      console.error("Error accessing microphone:", error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && recording) {
      mediaRecorder.stop();
      setRecording(false);
      setPaused(false);
      mediaRecorder.stream.getTracks().forEach((track) => track.stop());
    }
  };

  const pauseRecording = () => {
    if (mediaRecorder && recording) {
      mediaRecorder.pause();
      setPaused(true);
    }
  };

  const resumeRecording = () => {
    if (mediaRecorder && paused) {
      mediaRecorder.resume();
      setPaused(false);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUploadClick = async () => {
    if (selectedFile) {
      await uploadAudio(selectedFile);
      setSelectedFile(null);
      const fileInput = document.querySelector('input[type="file"]');
      if (fileInput) fileInput.value = "";
    }
  };

  const uploadAudio = async (audioBlob) => {
    if (!user) return;

    setUploading(true);
    try {
      const timestamp = new Date().getTime();
      const storageRef = ref(storage, `audio/${user.uid}/${timestamp}.webm`);
      const uploadTask = await uploadBytes(storageRef, audioBlob);
      const downloadURL = await getDownloadURL(uploadTask.ref);

      await addDoc(collection(db, "recordings"), {
        userId: user.uid,
        userName: user.displayName,
        audioUrl: downloadURL,
        timestamp: new Date().getTime(),
      });

      setAudioURL("");
      setAudioChunks([]);
    } catch (error) {
      console.error("Error uploading audio:", error);
      toast.error("Error uploading audio");
    } finally {
      setUploading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      router.push("/");
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  return (
    <div className="h-[calc(100vh-4rem)] w-full bg-gray-50 dark:bg-gray-900 overflow-hidden">
      <div className="h-full p-4 sm:p-6 md:p-8 overflow-y-auto scrollbar-hide">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          <Tabs 
            selectedKey={activeTab} 
            onSelectionChange={setActiveTab}
            className="mb-8"
            variant="underlined"
            color="success"
            aria-label="Recording options"
            classNames={{
              base: "flex flex-col items-center",
              tabList: "gap-6 relative rounded-none p-0 border-b border-divider flex justify-center w-full",
              tab: "px-6 py-3 text-md font-medium",
              cursor: "w-full bg-gradient-to-r from-green-500 to-teal-500",
              panel: "py-0 mt-6 w-full"
            }}
          >
            <Tab 
              key="personal" 
              title={
                <div className="flex items-center space-x-2">
                  <FaMicrophone className="w-4 h-4" />
                  <span>Personal</span>
                </div>
              }
            >
              <Card className="mb-8 overflow-visible mt-6">
                <CardBody className="p-6 flex flex-col items-center justify-center">
                  <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
                    Record Your Audio
                  </h2>
                  <AudioRecorder />
                </CardBody>
              </Card>
            </Tab>
            <Tab 
              key="other" 
              title={
                <div className="flex items-center space-x-2">
                  <FaUsers className="w-4 h-4" />
                  <span>Other Person</span>
                </div>
              }
            >
              <Card className="mb-8 overflow-visible mt-6">
                <CardBody className="p-6 flex flex-col items-center justify-center">
                  <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
                    Record for Someone Else
                  </h2>
                  <OtherPersonAudioRecorder />
                </CardBody>
              </Card>
            </Tab>
          </Tabs>

          <div className="relative flex items-center justify-center my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300 dark:border-gray-700"></div>
            </div>
            <div className="relative flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
              <span className="text-lg font-medium text-gray-500 dark:text-gray-400 bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
                OR
              </span>
            </div>
          </div>

          <Card className="overflow-visible">
            <CardBody className="p-6 flex flex-col items-center justify-center">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
                Upload Audio Files
              </h2>
              <FileUploader />
            </CardBody>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
