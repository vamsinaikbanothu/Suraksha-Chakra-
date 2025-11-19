
import React, { useState, useCallback } from 'react';
import { UploadCloudIcon } from './Icons';

interface FileUploaderProps {
  onFilesSelected: (files: FileList) => void;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFilesSelected }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(e.dataTransfer.files);
    }
  }, [onFilesSelected]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(e.target.files);
    }
  };

  return (
    <div className="flex-grow flex items-center justify-center">
      <div 
        className={`w-full max-w-3xl p-8 border-4 border-dashed rounded-2xl transition-all duration-300 ${isDragging ? 'border-blue-500 bg-blue-900/30 scale-105' : 'border-gray-600 hover:border-gray-500 animate-pulse-border'}`}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          id="file-upload"
          multiple
          accept="image/*,video/*,application/pdf"
          className="hidden"
          onChange={handleChange}
        />
        <label htmlFor="file-upload" className="flex flex-col items-center justify-center text-center cursor-pointer">
          <UploadCloudIcon className="w-16 h-16 mb-4 text-gray-400" />
          <h2 className="text-2xl font-bold text-white mb-2">Drag & Drop Files Here</h2>
          <p className="text-gray-400">or click to browse</p>
          <p className="text-sm text-gray-500 mt-4">Supports Images, Videos, and PDFs</p>
        </label>
      </div>
    </div>
  );
};