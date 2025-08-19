import React, { useState, useRef } from 'react';
import FileUpload from './components/FileUpload';
import ProcessingScreen from './components/ProcessingScreen';
import DataOutput from './components/DataOutput';
import ApiDebugger from './components/ApiDebugger';

const App = () => {
  const [step, setStep] = useState(1);
  const [transcript, setTranscript] = useState('');
  const [participants, setParticipants] = useState([]);
  const [actionItems, setActionItems] = useState([]);
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [apiCalls, setApiCalls] = useState([]);
  const [createdObjects, setCreatedObjects] = useState([]);
  const [showDebug, setShowDebug] = useState(true); // Show debug by default
  const [processingStep, setProcessingStep] = useState('');
  const [canCancel, setCanCancel] = useState(false);
  const [rawExtractedData, setRawExtractedData] = useState('');
  const [debugInfo, setDebugInfo] = useState([]);
  
  const cancelRef = useRef(false);

  const API_BASE = 'https://builder.empromptu.ai/api_tools';
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer caa0d33735f49caccbfee7f16cc570fe',
    'X-Generated-App-ID': 'af318f22-5cb6-45a8-9463-ad540575c906',
    'X-Usage-Key': 'b750f8967a09cba586dddbb60e459a51'
  };

  const addDebugInfo = (message, data = null) => {
    const debugEntry = {
      timestamp: new Date().toISOString(),
      message,
      data: data ? JSON.stringify(data, null, 2) : null
    };
    setDebugInfo(prev => [...prev, debugEntry]);
    console.log('DEBUG:', message, data);
  };

  const logApiCall = (endpoint, method, payload, response) => {
    const call = {
      timestamp: new Date().toISOString(),
      endpoint,
      method,
      payload,
      response,
      id: Date.now()
    };
    setApiCalls(prev => [...prev, call]);
  };

  const makeApiCall = async (endpoint, method, payload) => {
    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        method,
        headers,
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      logApiCall(endpoint, method, payload, result);
      return result;
    } catch (error) {
      logApiCall(endpoint, method, payload, { error: error.message });
      throw error;
    }
  };

  // Improved JSON parsing function
  const parseExtractedData = (rawData) => {
    addDebugInfo('Starting to parse extracted data', rawData);
    
    let textToParse = '';
    
    // Handle different response formats
    if (rawData && rawData.value) {
      if (Array.isArray(rawData.value)) {
        textToParse = rawData.value[0] || '';
        addDebugInfo('Extracted from array', textToParse);
      } else if (typeof rawData.value === 'string') {
        textToParse = rawData.value;
        addDebugInfo('Extracted from string', textToParse);
      } else {
        textToParse = JSON.stringify(rawData.value);
        addDebugInfo('Stringified object', textToParse);
      }
    } else {
      textToParse = JSON.stringify(rawData);
      addDebugInfo('Fallback stringify', textToParse);
    }

    setRawExtractedData(textToParse);

    // Clean up the text
    let cleanedText = textToParse
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .replace(/^\s*[\r\n]/gm, '')
      .trim();

    addDebugInfo('Cleaned text', cleanedText);

    // Try to find JSON object in the text
    const jsonMatches = cleanedText.match(/\{[\s\S]*\}/);
    if (jsonMatches) {
      cleanedText = jsonMatches[0];
      addDebugInfo('Found JSON match', cleanedText);
    }

    // Try parsing as JSON
    try {
      const parsedData = JSON.parse(cleanedText);
      addDebugInfo('Successfully parsed JSON', parsedData);
      
      // Validate and normalize the structure
      const normalizedData = {
        participants: [],
        action_items: []
      };

      // Handle participants
      if (parsedData.participants && Array.isArray(parsedData.participants)) {
        normalizedData.participants = parsedData.participants;
      } else if (parsedData.participants) {
        normalizedData.participants = [parsedData.participants];
      }

      // Handle action items
      if (parsedData.action_items && Array.isArray(parsedData.action_items)) {
        normalizedData.action_items = parsedData.action_items.map(item => ({
          task: item.task || item.description || 'No task description',
          assigned_to: item.assigned_to || item.assignee || 'Unassigned',
          due_date: item.due_date || item.deadline || 'Not specified',
          priority: item.priority || 'Medium',
          context: item.context || item.background || 'No context provided'
        }));
      } else if (parsedData.action_items) {
        normalizedData.action_items = [parsedData.action_items];
      }

      addDebugInfo('Normalized data', normalizedData);
      return normalizedData;

    } catch (parseError) {
      addDebugInfo('JSON parsing failed, trying manual extraction', parseError.message);
      return extractDataManually(cleanedText);
    }
  };

  // Enhanced manual extraction
  const extractDataManually = (text) => {
    addDebugInfo('Starting manual extraction from text', text);
    
    const result = {
      participants: [],
      action_items: []
    };

    // Extract participants from the original transcript
    const namePattern = /([A-Z][a-z]+):/g;
    const names = new Set();
    let match;
    while ((match = namePattern.exec(transcript)) !== null) {
      names.add(match[1]);
    }
    result.participants = Array.from(names);
    addDebugInfo('Extracted participants from transcript', result.participants);

    // Look for action-oriented sentences in the transcript
    const sentences = transcript.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 0);
    
    sentences.forEach(sentence => {
      // Look for questions or requests that imply action items
      const actionPatterns = [
        /can you (.*?)(?:\?|$)/i,
        /will you (.*?)(?:\?|$)/i,
        /please (.*?)(?:\?|$)/i,
        /need to (.*?)(?:\?|$)/i,
        /should (.*?)(?:\?|$)/i
      ];

      for (const pattern of actionPatterns) {
        const actionMatch = sentence.match(pattern);
        if (actionMatch) {
          // Try to find who it's assigned to
          let assignedTo = 'Unassigned';
          for (const participant of result.participants) {
            if (sentence.includes(participant)) {
              assignedTo = participant;
              break;
            }
          }

          // Look for time references
          let dueDate = 'Not specified';
          const timePatterns = [
            /by (monday|tuesday|wednesday|thursday|friday|saturday|sunday)/i,
            /by (\w+day)/i,
            /by (tomorrow|today)/i,
            /by (next week|this week)/i
          ];
          
          for (const timePattern of timePatterns) {
            const timeMatch = sentence.match(timePattern);
            if (timeMatch) {
              dueDate = timeMatch[1];
              break;
            }
          }

          result.action_items.push({
            task: actionMatch[1].trim(),
            assigned_to: assignedTo,
            due_date: dueDate,
            priority: 'Medium',
            context: 'Extracted from meeting transcript'
          });
          break;
        }
      }
    });

    // Also look for affirmative responses that might indicate commitments
    sentences.forEach(sentence => {
      if (sentence.toLowerCase().includes('yes') || sentence.toLowerCase().includes('i\'ll')) {
        // Find who said it
        let speaker = 'Unassigned';
        const speakerMatch = sentence.match(/([A-Z][a-z]+):/);
        if (speakerMatch) {
          speaker = speakerMatch[1];
        }

        // This is a commitment, try to infer what they're committing to
        const prevSentenceIndex = sentences.indexOf(sentence) - 1;
        if (prevSentenceIndex >= 0) {
          const prevSentence = sentences[prevSentenceIndex];
          const actionMatch = prevSentence.match(/can you (.*?)(?:\?|$)/i);
          if (actionMatch) {
            result.action_items.push({
              task: actionMatch[1].trim(),
              assigned_to: speaker,
              due_date: 'Not specified',
              priority: 'Medium',
              context: 'Commitment from meeting transcript'
            });
          }
        }
      }
    });

    addDebugInfo('Manual extraction result', result);
    return result;
  };

  const handleFileUpload = (file, text) => {
    setTranscript(text);
    processTranscript(text);
  };

  const handleTextInput = (text) => {
    setTranscript(text);
    processTranscript(text);
  };

  const processTranscript = async (transcriptText) => {
    setLoading(true);
    setStep(2);
    setCanCancel(true);
    cancelRef.current = false;
    setDebugInfo([]); // Clear previous debug info

    addDebugInfo('Starting transcript processing', { transcriptLength: transcriptText.length });

    try {
      // Step 1: Ingest transcript data
      setProcessingStep('Ingesting transcript data...');
      const objectName = `meeting_transcript_${Date.now()}`;
      const ingestResult = await makeApiCall('/input_data', 'POST', {
        created_object_name: objectName,
        data_type: 'strings',
        input_data: [transcriptText]
      });
      setCreatedObjects(prev => [...prev, objectName]);
      addDebugInfo('Ingestion complete', ingestResult);

      if (cancelRef.current) return;

      // Step 2: Extract participants and action items with a more specific prompt
      setProcessingStep('Extracting participants and action items...');
      const extractedObjectName = `extracted_data_${Date.now()}`;
      const extractResult = await makeApiCall('/apply_prompt', 'POST', {
        created_object_names: [extractedObjectName],
        prompt_string: `Analyze this meeting transcript: {meeting_transcript}

Extract the following information and return it as a JSON object:

1. Find all participant names (people who spoke in the meeting)
2. Identify action items, tasks, or commitments made during the meeting

Return ONLY this JSON structure with no additional text:

{
  "participants": ["Name1", "Name2"],
  "action_items": [
    {
      "task": "specific task description",
      "assigned_to": "person name or Unassigned",
      "due_date": "deadline mentioned or Not specified",
      "priority": "High, Medium, or Low",
      "context": "brief context"
    }
  ]
}

For the transcript: "${transcriptText}"

Look for:
- Names followed by colons (Speaker:)
- Questions asking someone to do something
- Commitments or agreements to complete tasks
- Any mentioned deadlines or timeframes`,
        inputs: [{
          input_object_name: objectName,
          mode: 'combine_events'
        }]
      });
      setCreatedObjects(prev => [...prev, extractedObjectName]);
      addDebugInfo('Extraction prompt sent', extractResult);

      if (cancelRef.current) return;

      // Step 3: Get the extracted data
      setProcessingStep('Retrieving extracted data...');
      const result = await makeApiCall('/return_data', 'POST', {
        object_name: extractedObjectName,
        return_type: 'raw_text'
      });
      addDebugInfo('Raw data retrieved', result);

      if (cancelRef.current) return;

      const extractedData = parseExtractedData(result);
      addDebugInfo('Final extracted data', extractedData);
      
      setParticipants(extractedData.participants.map(name => ({ name, email: '' })));
      setActionItems(extractedData.action_items);
      setStep(3);

    } catch (error) {
      addDebugInfo('Error during processing', error);
      console.error('Error processing transcript:', error);
      alert(`Error processing transcript: ${error.message}`);
      setStep(1);
    }
    
    setLoading(false);
    setCanCancel(false);
  };

  const cancelProcessing = () => {
    cancelRef.current = true;
    setLoading(false);
    setCanCancel(false);
    setStep(1);
  };

  const generateEmails = async () => {
    setLoading(true);
    setStep(2);
    setProcessingStep('Generating follow-up emails...');
    
    try {
      // Group action items by assigned person
      const tasksByPerson = {};
      actionItems.forEach(item => {
        const assignee = item.assigned_to;
        if (assignee !== 'Unassigned' && assignee) {
          if (!tasksByPerson[assignee]) tasksByPerson[assignee] = [];
          tasksByPerson[assignee].push(item);
        }
      });

      const generatedEmails = [];

      // Generate emails for each person with tasks
      for (const [person, tasks] of Object.entries(tasksByPerson)) {
        const participant = participants.find(p => p.name === person);
        if (!participant?.email) continue;

        const taskDataName = `task_data_${Date.now()}_${person.replace(/\s+/g, '_')}`;
        await makeApiCall('/input_data', 'POST', {
          created_object_name: taskDataName,
          data_type: 'strings',
          input_data: [JSON.stringify({ person, tasks, meeting_transcript: transcript })]
        });
        setCreatedObjects(prev => [...prev, taskDataName]);

        const emailContentName = `email_content_${Date.now()}_${person.replace(/\s+/g, '_')}`;
        await makeApiCall('/apply_prompt', 'POST', {
          created_object_names: [emailContentName],
          prompt_string: `Create a professional follow-up email based on this data: {task_data}
          
          Format:
          Subject: Meeting Follow-up - Action Items for ${person}
          
          Dear ${person},
          
          Following our recent meeting, here are your assigned action items:
          
          [List each task with priority, due date, and context in a clear, professional format]
          
          Please confirm receipt and let me know if you have any questions.
          
          Best regards,
          [Meeting Organizer]`,
          inputs: [{
            input_object_name: taskDataName,
            mode: 'use_individually'
          }]
        });
        setCreatedObjects(prev => [...prev, emailContentName]);

        const emailResult = await makeApiCall('/return_data', 'POST', {
          object_name: emailContentName,
          return_type: 'pretty_text'
        });

        generatedEmails.push({
          recipient: participant.name,
          email: participant.email,
          content: emailResult.value[0] || emailResult.value
        });
      }

      setEmails(generatedEmails);
      setStep(3);
    } catch (error) {
      console.error('Error generating emails:', error);
      alert('Error generating emails. Please try again.');
      setStep(3);
    }
    
    setLoading(false);
  };

  const deleteAllObjects = async () => {
    try {
      for (const objectName of createdObjects) {
        await fetch(`${API_BASE}/objects/${objectName}`, {
          method: 'DELETE',
          headers
        });
      }
      setCreatedObjects([]);
      alert('All created objects deleted successfully');
    } catch (error) {
      console.error('Error deleting objects:', error);
      alert('Error deleting some objects');
    }
  };

  const resetApp = () => {
    setStep(1);
    setTranscript('');
    setParticipants([]);
    setActionItems([]);
    setEmails([]);
    setProcessingStep('');
    setRawExtractedData('');
    setDebugInfo([]);
  };

  const exportToCsv = () => {
    const csvContent = [
      ['Task', 'Assigned To', 'Due Date', 'Priority', 'Context'],
      ...actionItems.map(item => [
        item.task,
        item.assigned_to,
        item.due_date,
        item.priority,
        item.context
      ])
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'action_items.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Meeting Transcript Processor
              </h1>
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                  aria-label="Toggle dark mode"
                >
                  {darkMode ? 'âï¸' : 'ð'}
                </button>
                <button
                  onClick={() => setShowDebug(!showDebug)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  {showDebug ? 'Hide' : 'Show'} Debug
                </button>
                <button
                  onClick={deleteAllObjects}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  disabled={createdObjects.length === 0}
                >
                  Delete Objects
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Progress Steps */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center space-x-4">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                step >= 1 ? 'bg-primary-600 text-white' : 'bg-gray-300 text-gray-600'
              }`}>
                1
              </div>
              <div className={`h-1 w-16 ${step >= 2 ? 'bg-primary-600' : 'bg-gray-300'}`}></div>
              <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                step >= 2 ? 'bg-primary-600 text-white' : 'bg-gray-300 text-gray-600'
              }`}>
                2
              </div>
              <div className={`h-1 w-16 ${step >= 3 ? 'bg-primary-600' : 'bg-gray-300'}`}></div>
              <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                step >= 3 ? 'bg-primary-600 text-white' : 'bg-gray-300 text-gray-600'
              }`}>
                3
              </div>
            </div>
          </div>

          {/* Step Content */}
          {step === 1 && (
            <FileUpload 
              onFileUpload={handleFileUpload}
              onTextInput={handleTextInput}
              darkMode={darkMode}
            />
          )}

          {step === 2 && (
            <ProcessingScreen 
              processingStep={processingStep}
              canCancel={canCancel}
              onCancel={cancelProcessing}
              darkMode={darkMode}
            />
          )}

          {step === 3 && (
            <DataOutput 
              participants={participants}
              setParticipants={setParticipants}
              actionItems={actionItems}
              setActionItems={setActionItems}
              emails={emails}
              onGenerateEmails={generateEmails}
              onExportCsv={exportToCsv}
              onReset={resetApp}
              loading={loading}
              darkMode={darkMode}
            />
          )}
        </div>

        {/* Debug Panel */}
        {showDebug && (
          <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-lg max-h-96 overflow-y-auto">
            <div className="p-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Debug Information
                </h3>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {apiCalls.length} API calls | {createdObjects.length} objects | {debugInfo.length} debug entries
                </div>
              </div>

              {/* Debug Info */}
              <div className="mb-4">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Processing Steps:</h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {debugInfo.map((entry, index) => (
                    <div key={index} className="text-xs bg-gray-100 dark:bg-gray-700 p-2 rounded">
                      <div className="font-semibold">{entry.message}</div>
                      {entry.data && (
                        <pre className="mt-1 text-xs overflow-x-auto">{entry.data}</pre>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <ApiDebugger 
                apiCalls={apiCalls}
                createdObjects={createdObjects}
                darkMode={darkMode}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
