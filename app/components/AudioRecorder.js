'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardBody, Button } from '@nextui-org/react';
import { FaMicrophone, FaStop, FaPause, FaPlay, FaSave, FaTrash } from 'react-icons/fa';
// import { storage, db } from '../../firebase/config';
// import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function AudioRecorder() {
  const [recording, setRecording] = useState(false);
  const [paused, setPaused] = useState(false);
  const [audioURL, setAudioURL] = useState('');
  const [uploading, setUploading] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorder = useRef(null);
  const timerRef = useRef(null);
  const chunks = useRef([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      
      mediaRecorder.current.ondataavailable = (e) => {
        chunks.current.push(e.data);
      };

      mediaRecorder.current.onstop = () => {
        const blob = new Blob(chunks.current, { type: 'audio/wav' });
        const url = URL.createObjectURL(blob);
        setAudioURL(url);
        chunks.current = [];
      };

      mediaRecorder.current.start();
      setRecording(true);
      setPaused(false);
      setRecordingTime(0);
      
      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('Error accessing microphone:', err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && recording) {
      mediaRecorder.current.stop();
      mediaRecorder.current.stream.getTracks().forEach(track => track.stop());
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
        setRecordingTime(prev => prev + 1);
      }, 1000);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const uploadAudio = async (blob) => {
    if (!blob) return;

    setUploading(true);
    try {
      // const filename = `recording_${Date.now()}.wav`;
      // const storageRef = ref(storage, `recordings/${filename}`);
      // const snapshot = await uploadBytes(storageRef, blob);
      // const downloadURL = await getDownloadURL(snapshot.ref);

      // await addDoc(collection(db, 'recordings'), {
      //   url: downloadURL,
      //   filename,
      //   createdAt: serverTimestamp(),
      // });

      // setAudioURL('');
      setUploading(false);
    } catch (error) {
      console.error('Error uploading audio:', error);
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-8">
      <div className="relative w-48 h-48">
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full opacity-20 blur-xl"
          animate={recording ? {
            scale: [1, 1.2, 1],
            opacity: [0.2, 0.3, 0.2],
          } : {}}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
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
            ? 'Click to start recording' 
            : paused 
              ? 'Recording paused' 
              : 'Recording in progress...'}
        </p>
      </div>

      <AnimatePresence>
        {audioURL && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-md"
          >
            <Card className="bg-gradient-to-r from-blue-500/10 to-purple-500/10">
              <CardBody className="p-6">
                <div className="space-y-4">
                  <audio controls src={audioURL} className="w-full" />
                  <div className="flex gap-4">
                    <button
                      className="flex-1 flex items-center justify-center bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-md"
                      onClick={() => uploadAudio(audioURL)}
                    > 
                    <FaSave className="mr-2" />
                      Save
                    </button>
                    <button
                      className="flex-1 flex items-center justify-center bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-md"
                      onClick={() => {setAudioURL(''); setRecordingTime(0)}}
                    >
                      <FaTrash className="mr-2" />
                      Discard
                    </button>
                  </div>
                </div>
              </CardBody>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
