'use client';

import { useState } from 'react';
import { Card, CardBody, Button } from '@nextui-org/react';
import { motion } from 'framer-motion';
import { IoCloseCircle } from 'react-icons/io5';
// import { storage } from '../../firebase/config';
// import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export default function FileUploader() {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const uploadFiles = async () => {
    if (selectedFiles.length === 0) return;

    setUploading(true);
    try {
      // const uploadPromises = selectedFiles.map(async (file) => {
      //   const storageRef = ref(storage, `uploads/${file.name}`);
      //   const snapshot = await uploadBytes(storageRef, file);
      //   const downloadURL = await getDownloadURL(snapshot.ref);
      //   return downloadURL;
      // });

      // const urls = await Promise.all(uploadPromises);
      // console.log('Files uploaded successfully:', urls);
      setSelectedFiles([]);
    } catch (error) {
      console.error('Error uploading files:', error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardBody className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-center w-full">
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Audio files (WAV, MP3, etc.)
                </p>
              </div>
              <input
                type="file"
                className="hidden"
                multiple
                accept="audio/*"
                onChange={handleFileSelect}
              />
            </label>
          </div>

          {selectedFiles.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2"
            >
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Selected Files ({selectedFiles.length}):
              </div>
              {selectedFiles.map((file, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded-lg"
                >
                  <span className="text-sm text-gray-600 dark:text-gray-300 truncate">
                    {file.name}
                  </span>
                  <button
                    onClick={() => removeFile(index)}
                    className="text-gray-500 hover:text-red-500 transition-colors"
                  >
                    <IoCloseCircle size={20} />
                  </button>
                </motion.div>
              ))}
            </motion.div>
          )}

          <div className="flex justify-end">
            <button
              onClick={uploadFiles}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded transition-colors disabled:bg-gray-300 disabled:text-gray-700 disabled:cursor-not-allowed"
              disabled={uploading || selectedFiles.length === 0}
            >
              {uploading ? 'Uploading...' : 'Upload Files'}
            </button>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
