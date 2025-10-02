import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { Election, Candidate } from '../../types';
import Header from '../../components/common/Header';
import { useAuth } from '../../hooks/useAuth';

const VotePage: React.FC = () => {
  const { electionId } = useParams<{ electionId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [election, setElection] = useState<Election | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<string>('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!electionId) {
      navigate('/student');
      return;
    }
    const fetchData = async () => {
      try {
        setLoading(true);
        const electionData = await api.getElectionById(electionId);
        if (!electionData || electionData.status !== 'Ongoing') {
          setError('This election is not available for voting.');
          setElection(null);
        } else {
          setElection(electionData);
          const candidateData = await api.getCandidates(electionId);
          setCandidates(candidateData);
        }
      } catch (e) {
        setError('Failed to load election data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [electionId, navigate]);

  const handleSubmitVote = async () => {
    if (!selectedCandidate || !user || !electionId) {
      setError('Please select a candidate before submitting.');
      return;
    }
    try {
      await api.castVote(user.id, electionId, selectedCandidate);
      alert('Your vote has been cast successfully!');
      navigate('/student');
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred while casting your vote.');
      }
    }
  };

  if (loading) return <div className="p-8">Loading election...</div>;

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
      <Header />
      <main className="container mx-auto p-8">
        <div className="max-w-2xl mx-auto bg-white dark:bg-slate-800 p-8 rounded-lg shadow-md">
          {election ? (
            <>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">{election.title}</h1>
              <p className="text-slate-600 dark:text-slate-400 mt-2">{election.description}</p>
              <div className="mt-8 space-y-4">
                <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200">Select a Candidate</h2>
                {candidates.map((candidate) => (
                  <label key={candidate.id} className="flex items-center p-4 border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 has-[:checked]:bg-blue-50 has-[:checked]:border-blue-500">
                    <input
                      type="radio"
                      name="candidate"
                      value={candidate.id}
                      checked={selectedCandidate === candidate.id}
                      onChange={(e) => setSelectedCandidate(e.target.value)}
                      className="h-5 w-5 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-4 text-lg font-medium text-slate-800 dark:text-slate-100">{candidate.name}</span>
                  </label>
                ))}
              </div>
              {error && <p className="text-red-500 mt-4">{error}</p>}
              <div className="mt-8 flex justify-end">
                <button
                  onClick={handleSubmitVote}
                  disabled={!selectedCandidate}
                  className="bg-blue-600 text-white px-8 py-3 rounded-md font-semibold hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed"
                >
                  Submit Vote
                </button>
              </div>
            </>
          ) : (
            <div className="text-center">
              <h2 className="text-2xl font-bold text-red-500">Error</h2>
              <p className="text-slate-600 dark:text-slate-400 mt-2">{error || 'Election not found.'}</p>
              <button onClick={() => navigate('/student')} className="mt-6 bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700">
                Back to Dashboard
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default VotePage;
