import React from 'react';

const ProcessingScreen = ({ processingStep, canCancel, onCancel, darkMode }) => {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-12 text-center">
        <div className="space-y-6">
          <div className="spinner mx-auto"></div>
          
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Processing Transcript
            </h2>
            <p 
              className="text-gray-600 dark:text-gray-300"
              aria-live="polite"
              aria-atomic="true"
            >
              {processingStep || 'Initializing...'}
            </p>
          </div>

          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div className="bg-primary-600 h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
          </div>

          {canCancel && (
            <button
              onClick={onCancel}
              className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
              aria-label="Cancel processing"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProcessingScreen;
