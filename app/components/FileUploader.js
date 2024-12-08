"use client";

import { useAuth } from "@/context/AuthContext";
import { db, storage } from "@/firebase/config";
import { Card, CardBody } from "@nextui-org/react";
import { doc, increment, updateDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { IoCloseCircle } from "react-icons/io5";
import { MdCancel } from "react-icons/md";
import { v4 } from "uuid";

export default function FileUploader() {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const uploadTasksRef = useRef({});
  const { user } = useAuth();
  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    setSelectedFiles((prev) => [...prev, ...files]);
    // Initialize progress for each file
    const newProgress = {};
    files.forEach((file) => {
      newProgress[file.name] = 0;
    });
    setUploadProgress((prev) => ({ ...prev, ...newProgress }));
  };

  const removeFile = (index) => {
    const fileToRemove = selectedFiles[index];
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setUploadProgress((prev) => {
      const newProgress = { ...prev };
      delete newProgress[fileToRemove.name];
      return newProgress;
    });
  };

  const cancelUpload = (fileName) => {
    if (uploadTasksRef.current[fileName]) {
      uploadTasksRef.current[fileName].cancel();
      delete uploadTasksRef.current[fileName];

      // Update progress state
      setUploadProgress((prev) => {
        const newProgress = { ...prev };
        delete newProgress[fileName];
        return newProgress;
      });

      // Remove file from selected files
      setSelectedFiles((prev) => prev.filter((file) => file.name !== fileName));

      toast.success(`Cancelled upload of ${fileName}`);
    }
  };

  const uploadFiles = async () => {
    if (selectedFiles.length === 0) return;
    let userInfo = localStorage.getItem("userInfo");
    if (!userInfo) {
      toast.error("User not found");
      return;
    }
    userInfo = JSON.parse(userInfo);
    setUploading(true);
    try {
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
      const uploadPromises = selectedFiles.map(async (file) => {
        const storageRef = ref(storage, `recordings/${filename}`);
        const uploadTask = uploadBytesResumable(storageRef, file);

        // Store upload task for potential cancellation
        uploadTasksRef.current[file.name] = uploadTask;

        // Set up progress monitoring
        return new Promise((resolve, reject) => {
          uploadTask.on(
            "state_changed",
            (snapshot) => {
              const progress =
                (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              setUploadProgress((prev) => ({
                ...prev,
                [file.name]: progress,
              }));
            },
            (error) => {
              // Check if the error is due to cancellation
              if (error.code === "storage/canceled") {
                console.log("Upload was canceled");
                resolve(null); // Resolve with null for canceled uploads
              } else {
                console.error("Error uploading file:", error);
                reject(error);
              }
            },
            async () => {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              // Clean up the upload task reference
              delete uploadTasksRef.current[file.name];
              resolve(downloadURL);
            }
          );
        });
      });

      const urls = await Promise.all(uploadPromises);
      const successfulUploads = urls.filter((url) => url !== null);
      console.log("Files uploaded successfully:", successfulUploads);

      if (successfulUploads.length > 0) {
        toast.success("Files uploaded successfully");

        // Increment totalUploads for the user
        const userRef = doc(db, "users", user.uid);
        await updateDoc(userRef, {
          totalUploads: increment(successfulUploads.length),
        });
      }

      setSelectedFiles([]);
      setUploadProgress({});
      uploadTasksRef.current = {};
    } catch (error) {
      console.error("Error uploading files:", error);
      toast.error("Error uploading files");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <Card className="w-full">
        <CardBody>
          <div className="flex flex-col gap-4">
            <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                  <span className="font-semibold">Click to upload</span> or drag
                  and drop
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Audio files (WAV, MP3, etc.)
                </p>
              </div>
              <input
                type="file"
                className="hidden"
                accept="audio/*"
                multiple
                onChange={handleFileSelect}
                disabled={uploading}
              />
            </label>

            {selectedFiles.length > 0 && (
              <div className="mt-4">
                <h3 className="text-lg font-semibold mb-2">Selected Files:</h3>
                <div className="space-y-3">
                  {selectedFiles.map((file, index) => (
                    <div
                      key={index}
                      className="flex flex-col gap-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm truncate flex-1">
                          {file.name}
                        </span>
                        {uploading &&
                        uploadProgress[file.name] > 0 &&
                        uploadProgress[file.name] < 100 ? (
                          <button
                            onClick={() => cancelUpload(file.name)}
                            className="text-red-500 hover:text-red-600 ml-2"
                            title="Cancel Upload"
                          >
                            <MdCancel className="w-5 h-5" />
                          </button>
                        ) : (
                          <button
                            onClick={() => removeFile(index)}
                            disabled={uploading}
                            className="text-red-500 hover:text-red-600 disabled:text-gray-400 ml-2"
                          >
                            <IoCloseCircle className="w-5 h-5" />
                          </button>
                        )}
                      </div>
                      {uploadProgress[file.name] > 0 && (
                        <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-600">
                          <div
                            className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                            style={{ width: `${uploadProgress[file.name]}%` }}
                          ></div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={uploadFiles}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded transition-colors disabled:bg-gray-300 disabled:text-gray-700 disabled:cursor-not-allowed"
              disabled={uploading || selectedFiles.length === 0}
            >
              {uploading ? "Uploading..." : "Upload Files"}
            </button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
