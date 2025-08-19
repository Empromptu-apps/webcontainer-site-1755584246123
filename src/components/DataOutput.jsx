import React, { useState } from 'react';

const DataOutput = ({ 
  participants, 
  setParticipants, 
  actionItems, 
  setActionItems, 
  emails, 
  onGenerateEmails, 
  onExportCsv, 
  onReset, 
  loading,
  darkMode 
}) => {
  const [activeTab, setActiveTab] = useState('participants');
  const [sortField, setSortField] = useState('');
  const [sortDirection, setSortDirection] = useState('asc');

  const updateParticipantEmail = (index, email) => {
    const updated = [...participants];
    updated[index].email = email;
    setParticipants(updated);
  };

  const updateActionItem = (index, field, value) => {
    const updated = [...actionItems];
    updated[index][field] = value;
    setActionItems(updated);
  };

  const handleSort = (field) => {
    const direction = sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
    setSortField(field);
    setSortDirection(direction);

    const sorted = [...actionItems].sort((a, b) => {
      if (direction === 'asc') {
        return a[field] > b[field] ? 1 : -1;
      } else {
        return a[field] < b[field] ? 1 : -1;
      }
    });
    setActionItems(sorted);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
        {/* Tabs */}
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {[
              { id: 'participants', label: 'Participants', count: participants.length },
              { id: 'actions', label: 'Action Items', count: actionItems.length },
              { id: 'emails', label: 'Generated Emails', count: emails.length }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
                aria-selected={activeTab === tab.id}
                role="tab"
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Participants Tab */}
          {activeTab === 'participants' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Meeting Participants
                </h3>
              </div>
              
              <div className="overflow-x-auto">
                <table className="table table-striped table-hover w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Email Address
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {participants.map((participant, index) => (
                      <tr key={index}>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                          {participant.name}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <input
                            type="email"
                            placeholder="Enter email address"
                            value={participant.email}
                            onChange={(e) => updateParticipantEmail(index, e.target.value)}
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            aria-label={`Email for ${participant.name}`}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Action Items Tab */}
          {activeTab === 'actions' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Action Items
                </h3>
                <button
                  onClick={onExportCsv}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
                >
                  Download CSV
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="table table-striped table-hover w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      {[
                        { key: 'task', label: 'Task' },
                        { key: 'assigned_to', label: 'Assigned To' },
                        { key: 'due_date', label: 'Due Date' },
                        { key: 'priority', label: 'Priority' },
                        { key: 'context', label: 'Context' }
                      ].map((column) => (
                        <th
                          key={column.key}
                          className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                          onClick={() => handleSort(column.key)}
                          aria-sort={sortField === column.key ? sortDirection : 'none'}
                        >
                          <div className="flex items-center space-x-1">
                            <span>{column.label}</span>
                            {sortField === column.key && (
                              <span>{sortDirection === 'asc' ? 'â' : 'â'}</span>
                            )}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {actionItems.map((item, index) => (
                      <tr key={index}>
                        <td className="px-4 py-4">
                          <textarea
                            value={item.task}
                            onChange={(e) => updateActionItem(index, 'task', e.target.value)}
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm resize-none"
                            rows="2"
                            aria-label={`Task ${index + 1}`}
                          />
                        </td>
                        <td className="px-4 py-4">
                          <select
                            value={item.assigned_to}
                            onChange={(e) => updateActionItem(index, 'assigned_to', e.target.value)}
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                            aria-label={`Assignee for task ${index + 1}`}
                          >
                            <option value="Unassigned">Unassigned</option>
                            {participants.map(p => (
                              <option key={p.name} value={p.name}>{p.name}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-4">
                          <input
                            type="text"
                            value={item.due_date}
                            onChange={(e) => updateActionItem(index, 'due_date', e.target.value)}
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                            aria-label={`Due date for task ${index + 1}`}
                          />
                        </td>
                        <td className="px-4 py-4">
                          <select
                            value={item.priority}
                            onChange={(e) => updateActionItem(index, 'priority', e.target.value)}
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                            aria-label={`Priority for task ${index + 1}`}
                          >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                          </select>
                        </td>
                        <td className="px-4 py-4">
                          <input
                            type="text"
                            value={item.context}
                            onChange={(e) => updateActionItem(index, 'context', e.target.value)}
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                            aria-label={`Context for task ${index + 1}`}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-center">
                <button
                  onClick={onGenerateEmails}
                  disabled={loading || participants.some(p => !p.email)}
                  className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
                >
                  {loading ? 'Generating...' : 'Generate Follow-up Emails'}
                </button>
              </div>
            </div>
          )}

          {/* Emails Tab */}
          {activeTab === 'emails' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Generated Follow-up Emails
                </h3>
              </div>

              {emails.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500 dark:text-gray-400">
                    No emails generated yet. Complete the action items and generate emails.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {emails.map((email, index) => (
                    <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-gray-50 dark:bg-gray-700">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="font-semibold text-gray-900 dark:text-white">
                          To: {email.recipient} ({email.email})
                        </h4>
                        <button
                          onClick={() => copyToClipboard(email.content)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-700"
                          aria-label={`Copy email for ${email.recipient}`}
                        >
                          Copy Email
                        </button>
                      </div>
                      <pre className="whitespace-pre-wrap bg-white dark:bg-gray-800 p-4 rounded-lg text-sm text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600 overflow-x-auto">
                        {email.content}
                      </pre>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4 bg-gray-50 dark:bg-gray-700">
          <div className="flex justify-center">
            <button
              onClick={onReset}
              className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 dark:focus:ring-offset-gray-700"
            >
              Process Another Transcript
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataOutput;
