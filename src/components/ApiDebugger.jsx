import React, { useState } from 'react';

const ApiDebugger = ({ apiCalls, createdObjects, darkMode }) => {
  const [expandedCall, setExpandedCall] = useState(null);

  const toggleCall = (callId) => {
    setExpandedCall(expandedCall === callId ? null : callId);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-lg max-h-96 overflow-y-auto">
      <div className="p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            API Debug Panel
          </h3>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {apiCalls.length} calls | {createdObjects.length} objects created
          </div>
        </div>

        <div className="space-y-2">
          {apiCalls.map((call) => (
            <div key={call.id} className="border border-gray-200 dark:border-gray-700 rounded-lg">
              <button
                onClick={() => toggleCall(call.id)}
                className="w-full px-4 py-2 text-left bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-t-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <div className="flex justify-between items-center">
                  <span className="font-mono text-sm">
                    {call.method} {call.endpoint}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {new Date(call.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              </button>
              
              {expandedCall === call.id && (
                <div className="p-4 bg-white dark:bg-gray-800 rounded-b-lg">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Request</h4>
                      <pre className="text-xs bg-gray-100 dark:bg-gray-700 p-2 rounded overflow-x-auto">
                        {JSON.stringify(call.payload, null, 2)}
                      </pre>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Response</h4>
                      <pre className="text-xs bg-gray-100 dark:bg-gray-700 p-2 rounded overflow-x-auto">
                        {JSON.stringify(call.response, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {createdObjects.length > 0 && (
          <div className="mt-4">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Created Objects</h4>
            <div className="flex flex-wrap gap-2">
              {createdObjects.map((obj, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-xs font-mono"
                >
                  {obj}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApiDebugger;
