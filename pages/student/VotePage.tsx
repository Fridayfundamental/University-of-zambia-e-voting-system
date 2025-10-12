
import React, { useEffect, useState } from 'react';
// Fix: Use namespace import for react-router-dom to handle potential module resolution issues.
import * as ReactRouterDOM from 'react-router-dom';
import { api } from '../../services/api';
import { Election, Candidate, Position } from '../../types';
import Header from '../../components/common/Header';
import { useAuth } from '../../hooks/useAuth';
import Modal from '../../components/common/Modal';

const VotePage: React.FC = () => {
  const { electionId: urlElectionId } = ReactRouterDOM.useParams<{ electionId: string }>();
  const navigate = ReactRouterDOM.useNavigate();
  const { user } = useAuth();
  
  const [election, setElection] = useState<Election | null>(null);
  const [positions, setPositions] = useState<Position[]>([]);
  const [candidates, setCandidates] = useState<Record<string, Candidate[]>>({});
  const [selectedCandidates, setSelectedCandidates] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [manifestoModal, setManifestoModal] = useState<{isOpen: boolean; candidate: Candidate | null}>({isOpen: false, candidate: null});


  // The true election ID comes from the authenticated user context
  const electionId = user?.electionId;

  useEffect(() => {
    if (!electionId || electionId !== urlElectionId) {
      setError("Authentication error or invalid election link.");
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        const electionData = await api.getElectionById(electionId);
        
        if (!electionData || electionData.status !== 'Ongoing') {
          setError('This election is not available for voting at this time.');
          setElection(null);
          setLoading(false);
          return;
        } 
        
        setElection(electionData);
        const positionData = await api.getPositions(electionId);
        setPositions(positionData);

        const candidatePromises = positionData.map(p => api.getCandidates(p.id));
        const candidatesByPosition = await Promise.all(candidatePromises);
        
        const candidateMap: Record<string, Candidate[]> = {};
        positionData.forEach((p, index) => {
          candidateMap[p.id] = candidatesByPosition[index];
        });
        setCandidates(candidateMap);

      } catch (e) {
        setError('Failed to load election data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [electionId, urlElectionId, navigate]);
  
  const handleSelectCandidate = (positionId: string, candidateId: string) => {
    setSelectedCandidates(prev => ({ ...prev, [positionId]: candidateId }));
    setError('');
  };

  const handleSubmitVote = async () => {
    if (Object.keys(selectedCandidates).length !== positions.length) {
      setError('Please select a candidate for every position.');
      return;
    }
    if (!user || !user.studentId || !electionId) {
        setError('An authentication error occurred.');
        return;
    }

    try {
      const votesToCast = Object.keys(selectedCandidates).map((positionId) => ({
        positionId,
        candidateId: selectedCandidates[positionId],
      }));

      await api.castVote(user.studentId, electionId, votesToCast);
      alert('Your vote has been cast successfully! You will now be logged out.');
      navigate('/login');
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred while casting your vote.');
      }
    }
  };

  if (loading) return (
    <>
      <Header />
      <div className="p-8 text-center">Loading election...</div>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
      <Header />
      <main className="container mx-auto p-4 sm:p-8">
        <div className="max-w-3xl mx-auto bg-white dark:bg-slate-800 rounded-lg shadow-md overflow-hidden">
          {election ? (
            <>
              {election.imageUrl && (
                <img src={election.imageUrl} alt={election.title} className="w-full h-48 object-cover" />
              )}
              <div className="p-6 sm:p-8">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">{election.title}</h1>
                <p className="text-slate-600 dark:text-slate-400 mt-2">{election.description}</p>
                
                <div className="mt-8 space-y-8">
                  {positions.map(position => (
                    <div key={position.id}>
                      <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200">{position.name}</h2>
                      <div className="mt-4 space-y-4">
                        {candidates[position.id]?.map((candidate) => (
                          <label key={candidate.id} className="block border border-slate-200 dark:border-slate-700 rounded-lg has-[:checked]:bg-blue-50 has-[:checked]:border-blue-500 dark:has-[:checked]:bg-blue-900/20 dark:has-[:checked]:border-blue-500 transition-colors">
                            <div className="flex items-center p-4 cursor-pointer">
                              <input
                                type="radio"
                                name={`candidate-${position.id}`}
                                value={candidate.id}
                                checked={selectedCandidates[position.id] === candidate.id}
                                onChange={() => handleSelectCandidate(position.id, candidate.id)}
                                className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700"
                              />
                              <img src={candidate.imageUrl} alt={candidate.name} className="w-12 h-12 rounded-full object-cover ml-4"/>
                              <span className="ml-4 text-lg font-medium text-slate-800 dark:text-slate-100 flex-grow">{candidate.name}</span>
                              <button
                                type="button"
                                onClick={(e) => { e.preventDefault(); setManifestoModal({isOpen: true, candidate}) }}
                                className="ml-4 text-sm text-blue-600 dark:text-blue-400 hover:underline"
                              >
                                View Manifesto
                              </button>
                            </div>
                          </label>
                        ))}
                        {(!candidates[position.id] || candidates[position.id].length === 0) && (
                            <p className="text-slate-500">No candidates for this position.</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {error && <p className="text-red-500 mt-4 text-center font-semibold">{error}</p>}
                <div className="mt-8 flex justify-end">
                  <button
                    onClick={handleSubmitVote}
                    disabled={Object.keys(selectedCandidates).length !== positions.length || positions.length === 0}
                    className="bg-blue-600 text-white px-8 py-3 rounded-md font-semibold hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
                  >
                    Submit Vote
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-10 p-6">
              <h2 className="text-2xl font-bold text-red-500">Access Denied</h2>
              <p className="text-slate-600 dark:text-slate-400 mt-2">{error || 'This election is not available for voting.'}</p>
              <button onClick={() => navigate('/login')} className="mt-6 bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700">
                Back to Login
              </button>
            </div>
          )}
        </div>
      </main>
      {manifestoModal.isOpen && manifestoModal.candidate && (
          <Modal 
            isOpen={manifestoModal.isOpen} 
            onClose={() => setManifestoModal({isOpen: false, candidate: null})} 
            title={`${manifestoModal.candidate.name}'s Manifesto`}
          >
            <div className="prose prose-slate dark:prose-invert max-w-none">
                <p className="whitespace-pre-wrap">{manifestoModal.candidate.manifesto}</p>
            </div>
          </Modal>
      )}
    </div>
  );
};

export default VotePage;
