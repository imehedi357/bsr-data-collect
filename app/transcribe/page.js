"use client";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/firebase/config";
import { useStatusCheck } from "@/hooks/useStatusCheck";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import Loader from "../components/Loader";

export default function TranscribePage() {
  useStatusCheck();
  const { user } = useAuth();
  const [transcription, setTranscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editedSentence, setEditedSentence] = useState("");
  const userInfo = JSON.parse(localStorage.getItem("userInfo"));

  useEffect(() => {
    const fetchTranscription = async () => {
      if (!user) return;
      try {
        const collections = ["test", "train", "validation"];
        let nextTranscription = null;
        let collectionNameFound = null;

        for (const collectionName of collections) {
          const docRef = doc(db, "datasets", collectionName);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            const data = JSON.parse(docSnap.data().data);
            const found = data.find((item) => !item.transcribed);

            if (found) {
              nextTranscription = found;
              collectionNameFound = collectionName;
              break;
            }
          }
        }

        if (nextTranscription) {
          setTranscription(nextTranscription);
          setEditedSentence(nextTranscription.sentence);
          console.log(`Transcription found in collection: ${collectionNameFound}`);
        } else {
          setTranscription(null);
          console.log("No untranscribed items found in any collection.");
        }
      } catch (error) {
        console.error("Error fetching transcription:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTranscription();
  }, [user]);

  const handleSubmit = async () => {
    if (!transcription) return;
    setSubmitting(true);
    try {
      const collections = ["test", "train", "validation"];
      let collectionNameFound = null;
      let docRefFound = null;

      for (const collectionName of collections) {
        const docRef = doc(db, "datasets", collectionName);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = JSON.parse(docSnap.data().data);
          const found = data.find((item) => item.audio === transcription.audio);

          if (found) {
            collectionNameFound = collectionName;
            docRefFound = docRef;
            break;
          }
        }
      }

      if (docRefFound) {
        const docSnap = await getDoc(docRefFound);
        let data = JSON.parse(docSnap.data().data);
        let updatedData = data.map((item) =>
          item.audio === transcription.audio
            ? {
                ...item,
                sentence: editedSentence,
                transcribed: true,
                transcribed_by: userInfo.uid,
              }
            : item
        );
        await updateDoc(docRefFound, { data: JSON.stringify(updatedData) });

        const nextTranscription = updatedData.find((item) => !item.transcribed);
        if (nextTranscription) {
          setTranscription(nextTranscription);
          setEditedSentence(nextTranscription.sentence);
        } else {
          setTranscription(null);
        }
      }
    } catch (error) {
      console.error("Error updating transcription:", error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || submitting) {
    return <Loader />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-center mb-8 text-white">Transcribe</h1>

        {transcription ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gray-800 rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow border border-gray-700"
          >
            <audio controls className="w-full mb-4">
              <source src={transcription.audio} type="audio/wav" />
              Your browser does not support the audio element.
            </audio>

            <textarea
              className="w-full p-2 bg-gray-900 text-white rounded-lg border border-gray-700 h-min-auto"
              value={editedSentence}
              onChange={(e) => setEditedSentence(e.target.value)}
            />

            <button
              onClick={handleSubmit}
              className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-500"
            >
              Submit Transcription
            </button>
          </motion.div>
        ) : (
          <div className="text-center text-gray-300 mt-10">
            <p className="text-xl">No transcription available</p>
          </div>
        )}
      </div>
    </div>
  );
}