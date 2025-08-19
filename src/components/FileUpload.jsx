import React, { useState, useRef } from 'react';

const FileUpload = ({ onFileUpload, onTextInput, darkMode }) => {
  const [dragOver, setDragOver] = useState(false);
  const [transcript, setTranscript] = useState('');
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      setTranscript(text);
      onFileUpload(file, text);
    };
    reader.readAsText(file);
  };

  const handleSubmitText = () => {
    if (transcript.trim()) {
      onTextInput(transcript);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Upload Meeting Transcript
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Upload a file or paste your meeting transcript to get started
          </p>
        </div>

        {/* File Upload Area */}
        <div
          className={`border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200 ${
            dragOver
              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-primary-400 dark:hover:border-primary-500'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          role="button"
          tabIndex={0}
          aria-label="File upload area"
        >
          <div className="space-y-4">
            <div className="text-6xl">ð</div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Drop your transcript file here
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Supports TXT, DOCX, and PDF files
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
                aria-label="Choose file to upload"
              >
                Choose File
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.docx,.pdf"
                onChange={handleFileSelect}
                className="hidden"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {/* Text Input Area */}
        <div className="space-y-4">
          <div className="flex items-center">
            <div className="flex-1 h-px bg-gray-300 dark:bg-gray-600"></div>
            <span className="px-4 text-gray-500 dark:text-gray-400 font-medium">OR</span>
            <div className="flex-1 h-px bg-gray-300 dark:bg-gray-600"></div>
          </div>

          <div>
            <label 
              htmlFor="transcript-input"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Paste Transcript Text
            </label>
            <textarea
              id="transcript-input"
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Paste your meeting transcript here..."
              className="w-full h-48 p-4 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 resize-none"
              aria-describedby="transcript-help"
            />
            <p id="transcript-help" className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {transcript.length} characters
            </p>
          </div>

          <button
            onClick={handleSubmitText}
            disabled={!transcript.trim()}
            className="w-full py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
            aria-label="Process transcript text"
          >
            Process Transcript
          </button>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;
