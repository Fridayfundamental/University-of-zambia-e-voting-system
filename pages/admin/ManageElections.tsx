
import React, { useEffect, useState, FormEvent, ChangeEvent } from 'react';
import { api } from '../../services/api';
import { Election, Candidate, Position, Voter } from '../../types';
import Modal from '../../components/common/Modal';
import { PlusCircleIcon, EditIcon, TrashIcon, UserIcon } from '../../components/icons';

type EditableElection = Omit<Election, 'id' | 'status'>;
type EditableCandidate = Omit<Candidate, 'id' | 'positionId'>;

const ManageVotersModal: React.FC<{
  election: Election;
  onClose: () => void;
}> = ({ election, onClose }) => {
  const [voters, setVoters] = useState<Voter[]>([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [newStudentId, setNewStudentId] = useState('');

  useEffect(() => {
    fetchVoters();
  }, [election.id]);

  const fetchVoters = async () => {
    setLoading(true);
    const voterData = await api.getVotersForElection(election.id);
    setVoters(voterData);
    setLoading(false);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setProcessing(true);
    setMessage('');
    setError('');

    const reader = new FileReader();
    reader.onload = async (event) => {
        try {
            const text = event.target?.result as string;
            const studentIds = text.split(/\r?\n/).map(id => id.trim()).filter(id => id);
            if (studentIds.length === 0) {
                setError("CSV file is empty or formatted incorrectly. Please provide one student ID per line.");
                return;
            }
            const result = await api.batchAddVoters(election.id, studentIds);
            setMessage(`${result.success} voters added successfully. ${result.skipped} duplicates were skipped.`);
            fetchVoters();
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("An unknown error occurred during upload.");
            }
        } finally {
            setProcessing(false);
            e.target.value = ''; // Reset file input
        }
    };
    reader.onerror = () => {
        setError("Failed to read the file.");
        setProcessing(false);
    }
    reader.readAsText(file);
  };
  
  const handleManualAddVoter = async (e: FormEvent) => {
    e.preventDefault();
    if (!newStudentId.trim()) {
        setError("Please enter a student ID.");
        return;
    }

    setProcessing(true);
    setMessage('');
    setError('');

    try {
        await api.addVoter(election.id, newStudentId);
        setMessage(`Voter ${newStudentId} added successfully.`);
        setNewStudentId('');
        fetchVoters();
    } catch (err) {
        if (err instanceof Error) {
            setError(err.message);
        } else {
            setError("An unknown error occurred.");
        }
    } finally {
        setProcessing(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={`Voters for ${election.title}`}>
        <div className="mb-4 p-4 border-l-4 border-blue-500 bg-blue-50 dark:bg-slate-700/50 rounded-r-lg">
            <h4 className="font-bold text-slate-800 dark:text-slate-200">Batch Upload Voters</h4>
            <p className="text-sm text-slate-600 dark:text-slate-300">Upload a .csv file with one student ID per line.</p>
            <input 
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                disabled={processing}
                className="block w-full text-sm text-slate-500 mt-2 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-100 dark:file:bg-blue-900/50 dark:file:text-blue-200 file:text-blue-700 hover:file:bg-blue-200 dark:hover:file:bg-blue-900"
            />
        </div>

        <div className="my-4 text-center text-sm font-semibold text-slate-500 dark:text-slate-400">OR</div>

        <div className="mb-4 p-4 border-l-4 border-green-500 bg-green-50 dark:bg-slate-700/50 rounded-r-lg">
            <h4 className="font-bold text-slate-800 dark:text-slate-200">Add Single Voter</h4>
            <p className="text-sm text-slate-600 dark:text-slate-300">For late registrations or corrections.</p>
            <form onSubmit={handleManualAddVoter} className="flex items-center gap-2 mt-2">
                <input
                    type="text"
                    placeholder="Enter Student ID"
                    value={newStudentId}
                    onChange={(e) => setNewStudentId(e.target.value)}
                    disabled={processing}
                    className="flex-grow p-2 border rounded-md bg-white dark:bg-slate-600 border-slate-300 dark:border-slate-500 focus:ring-2 focus:ring-green-500 outline-none"
                    aria-label="New Student ID"
                />
                <button
                    type="submit"
                    disabled={processing}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-slate-400"
                >
                    Add
                </button>
            </form>
        </div>

        {processing && <p className="text-blue-500 text-sm mb-2 text-center">Processing, please wait...</p>}
        {error && <p className="text-red-500 text-sm mb-2 text-center">{error}</p>}
        {message && <p className="text-green-600 text-sm mb-2 text-center">{message}</p>}

        <div className="max-h-80 overflow-y-auto mt-4">
            {loading ? <p>Loading voters...</p> : (
                <table className="w-full text-sm text-left text-slate-500 dark:text-slate-400">
                    <thead className="text-xs text-slate-700 uppercase bg-slate-50 dark:bg-slate-700 dark:text-slate-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Student ID</th>
                            <th scope="col" className="px-6 py-3">Passcode</th>
                            <th scope="col" className="px-6 py-3">Voted</th>
                        </tr>
                    </thead>
                    <tbody>
                        {voters.map(voter => (
                            <tr key={voter.id} className="bg-white dark:bg-slate-800 border-b dark:border-slate-700">
                                <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{voter.studentId}</td>
                                <td className="px-6 py-4 font-mono text-slate-700 dark:text-slate-300">{voter.passcode}</td>
                                <td className={`px-6 py-4 font-semibold ${voter.hasVoted ? 'text-green-500' : 'text-red-500'}`}>
                                    {voter.hasVoted ? 'Yes' : 'No'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
            {voters.length === 0 && !loading && <p className="text-center p-4">No voters registered for this election yet.</p>}
        </div>
    </Modal>
  );
};


const ManageElections: React.FC = () => {
  const [elections, setElections] = useState<Election[]>([]);
  const [positions, setPositions] = useState<Record<string, Position[]>>({});
  const [candidates, setCandidates] = useState<Record<string, Candidate[]>>({});
  
  const [isElectionModalOpen, setIsElectionModalOpen] = useState(false);
  const [isVoterModalOpen, setIsVoterModalOpen] = useState(false);
  const [isCandidateModalOpen, setIsCandidateModalOpen] = useState(false);
  
  const [currentElection, setCurrentElection] = useState<Partial<Election> | null>(null);
  const [electionForVoters, setElectionForVoters] = useState<Election | null>(null);
  const [currentPositionId, setCurrentPositionId] = useState<string | null>(null);
  const [currentCandidate, setCurrentCandidate] = useState<Partial<Candidate> | null>(null);

  const [newPositionNames, setNewPositionNames] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchElections();
  }, []);

  const fetchElections = async () => {
    const electionData = await api.getElections();
    setElections(electionData);
    for (const e of electionData) {
      await fetchPositions(e.id);
    }
  };

  const fetchPositions = async (electionId: string) => {
    const positionData = await api.getPositions(electionId);
    setPositions(prev => ({ ...prev, [electionId]: positionData }));
    for (const p of positionData) {
      await fetchCandidates(p.id);
    }
  };

  const fetchCandidates = async (positionId: string) => {
    const candidateData = await api.getCandidates(positionId);
    setCandidates(prev => ({ ...prev, [positionId]: candidateData }));
  };

  const handleOpenElectionModal = (election: Partial<Election> | null = null) => {
    setCurrentElection(election);
    setIsElectionModalOpen(true);
  };
  
  const handleOpenVoterModal = (election: Election) => {
    setElectionForVoters(election);
    setIsVoterModalOpen(true);
  };

  const handleOpenCandidateModal = (positionId: string, candidate: Candidate | null = null) => {
    setCurrentPositionId(positionId);
    setCurrentCandidate(candidate);
    setIsCandidateModalOpen(true);
  };

  const handleCloseModals = () => {
    setIsElectionModalOpen(false);
    setIsVoterModalOpen(false);
    setIsCandidateModalOpen(false);
    setCurrentElection(null);
    setElectionForVoters(null);
    setCurrentPositionId(null);
    setCurrentCandidate(null);
  };

  const handleSaveElection = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const electionData = {
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      startDate: formData.get('startDate') as string,
      endDate: formData.get('endDate') as string,
      imageUrl: formData.get('imageUrl') as string,
    };
    
    if (currentElection?.id) {
      await api.updateElection(currentElection.id, electionData);
    } else {
      await api.createElection(electionData);
    }
    fetchElections();
    handleCloseModals();
  };

  const handleSaveCandidate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const candidateData: EditableCandidate = {
        name: formData.get('name') as string,
        imageUrl: formData.get('imageUrl') as string,
        manifesto: formData.get('manifesto') as string,
    };
    
    if (currentCandidate?.id) {
        await api.updateCandidate(currentCandidate.id, candidateData);
    } else if (currentPositionId) {
        await api.addCandidate(currentPositionId, candidateData);
    }
    
    if (currentPositionId) {
        fetchCandidates(currentPositionId);
    }
    handleCloseModals();
  };


  const handleDeleteElection = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this election and all its associated data?')) {
      await api.deleteElection(id);
      fetchElections();
    }
  };
  
  const handleAddPosition = async (electionId: string) => {
    const name = newPositionNames[electionId]?.trim();
    if (name) {
      await api.addPosition(electionId, name);
      fetchPositions(electionId);
      setNewPositionNames(prev => ({...prev, [electionId]: ''}));
    }
  };

  const handleDeletePosition = async (electionId: string, positionId: string) => {
     if (window.confirm('Are you sure you want to delete this position and all its candidates?')) {
      await api.deletePosition(positionId);
      fetchPositions(electionId);
    }
  }

  const handleDeleteCandidate = async (positionId: string, candidateId: string) => {
    await api.deleteCandidate(candidateId);
    fetchCandidates(positionId);
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Manage Elections</h1>
        <button
          onClick={() => handleOpenElectionModal()}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center gap-2"
        >
          <PlusCircleIcon className="w-5 h-5"/>
          Create Election
        </button>
      </div>

      <div className="space-y-6">
        {elections.map((election) => (
          <div key={election.id} className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">{election.title} <span className="text-sm font-normal text-slate-400">(ID: {election.id})</span></h2>
                <p className="text-slate-600 dark:text-slate-400">{election.description}</p>
                <p className="text-sm text-slate-500 mt-2">
                  {new Date(election.startDate).toLocaleDateString()} - {new Date(election.endDate).toLocaleDateString()}
                  <span className={`ml-4 font-semibold px-2 py-0.5 rounded-full text-xs ${
                    election.status === 'Ongoing' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                    election.status === 'Upcoming' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                    'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                  }`}>{election.status}</span>
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleOpenVoterModal(election)} className="p-2 text-slate-500 hover:text-green-600" title="Manage Voters"><UserIcon/></button>
                <button onClick={() => handleOpenElectionModal(election)} className="p-2 text-slate-500 hover:text-blue-600" title="Edit Election"><EditIcon/></button>
                <button onClick={() => handleDeleteElection(election.id)} className="p-2 text-slate-500 hover:text-red-600" title="Delete Election"><TrashIcon/></button>
              </div>
            </div>

            <div className="mt-6 border-t pt-4 border-slate-200 dark:border-slate-700">
              <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">Positions & Candidates</h3>
              <div className="space-y-4">
                {positions[election.id]?.map(pos => (
                  <div key={pos.id} className="p-4 rounded-md bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
                    <div className="flex justify-between items-center mb-3">
                        <h4 className="font-semibold text-slate-700 dark:text-slate-300">{pos.name}</h4>
                        <button onClick={() => handleDeletePosition(election.id, pos.id)} className="p-1 text-slate-400 hover:text-red-500" title="Delete Position"><TrashIcon className="w-4 h-4"/></button>
                    </div>
                    <div className="space-y-2">
                        {candidates[pos.id]?.map(c => (
                        <div key={c.id} className="flex justify-between items-center bg-white dark:bg-slate-800 p-2 rounded-md">
                            <div className="flex items-center gap-3">
                                <img src={c.imageUrl} alt={c.name} className="w-10 h-10 rounded-full object-cover"/>
                                <span className="text-slate-800 dark:text-slate-200">{c.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={() => handleOpenCandidateModal(pos.id, c)} className="p-1 text-slate-400 hover:text-blue-500" title="Edit Candidate"><EditIcon className="w-4 h-4"/></button>
                                <button onClick={() => handleDeleteCandidate(pos.id, c.id)} className="p-1 text-slate-400 hover:text-red-500" title="Delete Candidate"><TrashIcon className="w-4 h-4"/></button>
                            </div>
                        </div>
                        ))}
                    </div>
                    <button onClick={() => handleOpenCandidateModal(pos.id)} className="mt-3 bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 text-sm flex items-center gap-1">
                        <PlusCircleIcon className="w-4 h-4"/> Add Candidate
                    </button>
                  </div>
                ))}
              </div>
               <div className="flex gap-2 mt-4">
                  <input 
                    type="text" 
                    placeholder="New position name" 
                    value={newPositionNames[election.id] || ''}
                    onChange={(e) => setNewPositionNames(prev => ({...prev, [election.id]: e.target.value}))}
                    className="flex-grow p-2 border rounded bg-slate-100 dark:bg-slate-700 border-slate-300 dark:border-slate-600"
                  />
                  <button onClick={() => handleAddPosition(election.id)} className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600">Add Position</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {isElectionModalOpen && (
        <Modal isOpen={isElectionModalOpen} onClose={handleCloseModals} title={currentElection?.id ? 'Edit Election' : 'Create Election'}>
            <form onSubmit={handleSaveElection} className="space-y-4">
              <div>
                  <label htmlFor="title" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Title</label>
                  <input type="text" name="title" id="title" defaultValue={currentElection?.title} required className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-slate-50 dark:bg-slate-700"/>
              </div>
              <div>
                  <label htmlFor="description" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
                  <textarea name="description" id="description" defaultValue={currentElection?.description} required rows={3} className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-slate-50 dark:bg-slate-700"></textarea>
              </div>
              <div>
                  <label htmlFor="imageUrl" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Banner Image URL</label>
                  <input type="url" name="imageUrl" id="imageUrl" defaultValue={currentElection?.imageUrl} placeholder="https://example.com/image.png" className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-slate-50 dark:bg-slate-700"/>
              </div>
              <div>
                  <label htmlFor="startDate" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Start Date</label>
                  <input type="date" name="startDate" id="startDate" defaultValue={currentElection?.startDate?.split('T')[0]} required className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-slate-50 dark:bg-slate-700"/>
              </div>
              <div>
                  <label htmlFor="endDate" className="block text-sm font-medium text-slate-700 dark:text-slate-300">End Date</label>
                  <input type="date" name="endDate" id="endDate" defaultValue={currentElection?.endDate?.split('T')[0]} required className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-slate-50 dark:bg-slate-700"/>
              </div>
              <div className="flex justify-end gap-4">
                  <button type="button" onClick={handleCloseModals} className="px-4 py-2 bg-slate-200 dark:bg-slate-600 rounded-md hover:bg-slate-300 dark:hover:bg-slate-500">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Save</button>
              </div>
            </form>
        </Modal>
      )}

      {isCandidateModalOpen && (
        <Modal isOpen={isCandidateModalOpen} onClose={handleCloseModals} title={currentCandidate?.id ? 'Edit Candidate' : 'Add Candidate'}>
             <form onSubmit={handleSaveCandidate} className="space-y-4">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Candidate Name</label>
                    <input type="text" name="name" id="name" defaultValue={currentCandidate?.name} required className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm bg-slate-50 dark:bg-slate-700"/>
                </div>
                 <div>
                    <label htmlFor="imageUrl" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Image URL</label>
                    <input type="url" name="imageUrl" id="imageUrl" defaultValue={currentCandidate?.imageUrl} required placeholder="https://example.com/profile.png" className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm bg-slate-50 dark:bg-slate-700"/>
                </div>
                <div>
                    <label htmlFor="manifesto" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Manifesto</label>
                    <textarea name="manifesto" id="manifesto" defaultValue={currentCandidate?.manifesto} required rows={5} className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm bg-slate-50 dark:bg-slate-700"></textarea>
                </div>
                <div className="flex justify-end gap-4">
                    <button type="button" onClick={handleCloseModals} className="px-4 py-2 bg-slate-200 dark:bg-slate-600 rounded-md hover:bg-slate-300 dark:hover:bg-slate-500">Cancel</button>
                    <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Save Candidate</button>
                </div>
            </form>
        </Modal>
      )}

      {isVoterModalOpen && electionForVoters && (
        <ManageVotersModal election={electionForVoters} onClose={handleCloseModals} />
      )}
    </div>
  );
};

export default ManageElections;