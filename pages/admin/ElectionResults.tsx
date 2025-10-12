
import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Election, PositionResult } from '../../types';
import ResultsChart from '../../components/charts/ResultsChart';

const ElectionResults: React.FC = () => {
  const [elections, setElections] = useState<Election[]>([]);
  const [selectedElectionId, setSelectedElectionId] = useState<string>('');
  const [results, setResults] = useState<PositionResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchElections = async () => {
      const allElections = await api.getElections();
      // Only show results for completed elections
      const completedElections = allElections.filter(e => e.status === 'Completed');
      setElections(completedElections);
      if (completedElections.length > 0) {
        setSelectedElectionId(completedElections[0].id);
      }
    };
    fetchElections();
  }, []);

  useEffect(() => {
    if (selectedElectionId) {
      const fetchResults = async () => {
        setLoading(true);
        const data = await api.getElectionResults(selectedElectionId);
        setResults(data);
        setLoading(false);
      };
      fetchResults();
    } else {
      setResults([]);
    }
  }, [selectedElectionId]);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6 text-slate-800 dark:text-slate-100">Election Results</h1>

      <div className="mb-6">
        <label htmlFor="election-select" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Select an Election:
        </label>
        <select
          id="election-select"
          value={selectedElectionId}
          onChange={(e) => setSelectedElectionId(e.target.value)}
          className="mt-1 block w-full max-w-sm pl-3 pr-10 py-2 text-base border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md bg-slate-50 dark:bg-slate-700"
          disabled={elections.length === 0}
        >
          {elections.length > 0 ? (
            elections.map((election) => (
              <option key={election.id} value={election.id}>
                {election.title}
              </option>
            ))
          ) : (
            <option>No completed elections</option>
          )}
        </select>
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md">
        {loading ? (
          <p>Loading results...</p>
        ) : results.length > 0 ? (
          <div className="space-y-10">
            {results.map(positionResult => (
              <div key={positionResult.positionId}>
                <h2 className="text-2xl font-bold mb-4 text-slate-800 dark:text-slate-100">
                  Results for: {positionResult.positionName}
                </h2>
                {positionResult.results.length > 0 && positionResult.results.some(r => r.voteCount > 0) ? (
                  <ResultsChart results={positionResult.results} />
                ) : (
                  <p className="text-center h-64 flex items-center justify-center text-slate-500">No votes were cast for this position.</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-slate-500">
            {selectedElectionId ? 'No results found for this election.' : 'Please select an election to view results.'}
          </p>
        )}
      </div>
    </div>
  );
};

export default ElectionResults;
