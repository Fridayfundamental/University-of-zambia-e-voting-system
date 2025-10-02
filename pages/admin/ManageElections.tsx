import React, { useEffect, useState, FormEvent } from 'react';
import { api } from '../../services/api';
import { Election, Candidate } from '../../types';
import Modal from '../../components/common/Modal';
import { PlusCircleIcon, EditIcon, TrashIcon } from '../../components/icons';

type EditableElection = Omit<Election, 'id' | 'status'>;

const ManageElections: React.FC = () => {
  const [elections, setElections] = useState<Election[]>([]);
  const [candidates, setCandidates] = useState<Record<string, Candidate[]>>({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentElection, setCurrentElection] = useState<Partial<Election> | null>(null);
  const [newCandidateNames, setNewCandidateNames] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchElections();
  }, []);

  const fetchElections = async () => {
    const electionData = await api.getElections();
    setElections(electionData);
    electionData.forEach(e => fetchCandidates(e.id));
  };

  const fetchCandidates = async (electionId: string) => {
    const candidateData = await api.getCandidates(electionId);
    setCandidates(prev => ({ ...prev, [electionId]: candidateData }));
  };

  const handleOpenModal = (election: Partial<Election> | null = null) => {
    setCurrentElection(election);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentElection(null);
  };

  const handleSaveElection = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const electionData: EditableElection = {
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      startDate: formData.get('startDate') as string,
      endDate: formData.get('endDate') as string,
    };
    
    if (currentElection?.id) {
      await api.updateElection(currentElection.id, electionData);
    } else {
      await api.createElection(electionData);
    }
    fetchElections();
    handleCloseModal();
  };

  const handleDeleteElection = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this election?')) {
      await api.deleteElection(id);
      fetchElections();
    }
  };

  const handleAddCandidate = async (electionId: string) => {
    const name = newCandidateNames[electionId]?.trim();
    if (name) {
      await api.addCandidate(electionId, name);
      fetchCandidates(electionId);
      setNewCandidateNames(prev => ({...prev, [electionId]: ''}));
    }
  };

  const handleCandidateNameChange = (electionId: string, name: string) => {
     setNewCandidateNames(prev => ({...prev, [electionId]: name}));
  };

  const handleDeleteCandidate = async (electionId: string, candidateId: string) => {
    await api.deleteCandidate(candidateId);
    fetchCandidates(electionId);
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Manage Elections</h1>
        <button
          onClick={() => handleOpenModal()}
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
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">{election.title}</h2>
                <p className="text-slate-600 dark:text-slate-400">{election.description}</p>
                <p className="text-sm text-slate-500 mt-2">
                  {new Date(election.startDate).toLocaleDateString()} - {new Date(election.endDate).toLocaleDateString()}
                  <span className="ml-4 font-semibold">{election.status}</span>
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleOpenModal(election)} className="p-2 text-slate-500 hover:text-blue-600"><EditIcon/></button>
                <button onClick={() => handleDeleteElection(election.id)} className="p-2 text-slate-500 hover:text-red-600"><TrashIcon/></button>
              </div>
            </div>

            <div className="mt-4">
              <h3 className="font-semibold text-slate-800 dark:text-slate-200">Candidates</h3>
              <ul className="list-disc pl-5 mt-2 text-slate-700 dark:text-slate-300">
                {candidates[election.id]?.map(c => (
                  <li key={c.id} className="flex justify-between items-center">
                    <span>{c.name}</span>
                    <button onClick={() => handleDeleteCandidate(election.id, c.id)} className="p-1 text-slate-400 hover:text-red-500"><TrashIcon className="w-4 h-4"/></button>
                  </li>
                ))}
              </ul>
              <div className="flex gap-2 mt-2">
                <input 
                  type="text" 
                  placeholder="New candidate name" 
                  value={newCandidateNames[election.id] || ''}
                  onChange={(e) => handleCandidateNameChange(election.id, e.target.value)}
                  className="flex-grow p-2 border rounded bg-slate-100 dark:bg-slate-700 border-slate-300 dark:border-slate-600"
                />
                <button onClick={() => handleAddCandidate(election.id)} className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600">Add</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={currentElection?.id ? 'Edit Election' : 'Create Election'}>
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
            <label htmlFor="startDate" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Start Date</label>
            <input type="date" name="startDate" id="startDate" defaultValue={currentElection?.startDate?.split('T')[0]} required className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-slate-50 dark:bg-slate-700"/>
          </div>
          <div>
            <label htmlFor="endDate" className="block text-sm font-medium text-slate-700 dark:text-slate-300">End Date</label>
            <input type="date" name="endDate" id="endDate" defaultValue={currentElection?.endDate?.split('T')[0]} required className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-slate-50 dark:bg-slate-700"/>
          </div>
          <div className="flex justify-end gap-4">
            <button type="button" onClick={handleCloseModal} className="px-4 py-2 bg-slate-200 dark:bg-slate-600 rounded-md hover:bg-slate-300 dark:hover:bg-slate-500">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Save</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ManageElections;
