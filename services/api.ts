import { User, Election, Candidate, Vote, ElectionStatus, VoteResult } from '../types';

const MOCK_USERS: User[] = [
  { id: 'u1', username: 'admin', role: 'admin' },
  { id: 'u2', username: 'student', role: 'student' },
];

const MOCK_ELECTIONS: Election[] = [
  { id: 'e1', title: 'Student Council President', description: 'Elect the next president for the student council.', startDate: '2024-08-01', endDate: '2024-08-10', status: 'Completed' },
  { id: 'e2', title: 'Class Representative Election', description: 'Choose your class representative for the new semester.', startDate: '2024-09-01', endDate: '2024-09-05', status: 'Ongoing' },
  { id: 'e3', title: 'Sports Club Captain', description: 'Vote for the captain of the sports club.', startDate: '2025-02-10', endDate: '2025-02-15', status: 'Upcoming' },
];

const MOCK_CANDIDATES: Candidate[] = [
  { id: 'c1', name: 'Alice Johnson', electionId: 'e1' },
  { id: 'c2', name: 'Bob Smith', electionId: 'e1' },
  { id: 'c3', name: 'Charlie Brown', electionId: 'e2' },
  { id: 'c4', name: 'Diana Prince', electionId: 'e2' },
  { id: 'c5', name: 'Ethan Hunt', electionId: 'e3' },
];

const MOCK_VOTES: Vote[] = [
    {id: 'v1', studentId: 'u2', electionId: 'e1', candidateId: 'c1'},
];


const getFromStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.warn(`Error reading from localStorage key "${key}":`, error);
    return defaultValue;
  }
};

const saveToStorage = <T>(key: string, value: T): void => {
  localStorage.setItem(key, JSON.stringify(value));
};

const electionsDB = getFromStorage('elections', MOCK_ELECTIONS);
const candidatesDB = getFromStorage('candidates', MOCK_CANDIDATES);
const votesDB = getFromStorage('votes', MOCK_VOTES);

const updateElectionStatus = (election: Election): ElectionStatus => {
  const now = new Date();
  const start = new Date(election.startDate);
  const end = new Date(election.endDate);
  end.setHours(23, 59, 59); // End of day

  if (now > end) return 'Completed';
  if (now >= start && now <= end) return 'Ongoing';
  return 'Upcoming';
};

export const api = {
  login: async (username: string, password: string): Promise<User | null> => {
    // Mock password check
    if (password !== 'password') return null;
    const user = MOCK_USERS.find(u => u.username === username);
    return user || null;
  },

  getElections: async (): Promise<Election[]> => {
    const updatedElections = electionsDB.map(e => ({ ...e, status: updateElectionStatus(e) }));
    saveToStorage('elections', updatedElections);
    return updatedElections;
  },

  getElectionById: async (id: string): Promise<Election | null> => {
      const election = electionsDB.find(e => e.id === id);
      if (!election) return null;
      return { ...election, status: updateElectionStatus(election) };
  },

  createElection: async (data: Omit<Election, 'id' | 'status'>): Promise<Election> => {
    const newElection: Election = {
      ...data,
      id: `e${Date.now()}`,
      status: 'Upcoming', // Initial status
    };
    electionsDB.push(newElection);
    saveToStorage('elections', electionsDB);
    return newElection;
  },
  
  updateElection: async (id: string, data: Partial<Omit<Election, 'id' | 'status'>>): Promise<Election | null> => {
      const index = electionsDB.findIndex(e => e.id === id);
      if (index === -1) return null;
      electionsDB[index] = { ...electionsDB[index], ...data };
      saveToStorage('elections', electionsDB);
      return electionsDB[index];
  },

  deleteElection: async (id: string): Promise<void> => {
      const index = electionsDB.findIndex(e => e.id === id);
      if (index > -1) {
          electionsDB.splice(index, 1);
          saveToStorage('elections', electionsDB);
      }
  },

  getCandidates: async (electionId: string): Promise<Candidate[]> => {
    return candidatesDB.filter(c => c.electionId === electionId);
  },

  addCandidate: async (electionId: string, name: string): Promise<Candidate> => {
    const newCandidate: Candidate = {
        id: `c${Date.now()}`,
        name,
        electionId
    };
    candidatesDB.push(newCandidate);
    saveToStorage('candidates', candidatesDB);
    return newCandidate;
  },
  
  deleteCandidate: async (candidateId: string): Promise<void> => {
    const index = candidatesDB.findIndex(c => c.id === candidateId);
    if(index > -1) {
        candidatesDB.splice(index, 1);
        saveToStorage('candidates', candidatesDB);
    }
  },

  castVote: async (studentId: string, electionId: string, candidateId: string): Promise<Vote> => {
    const hasVoted = votesDB.some(v => v.studentId === studentId && v.electionId === electionId);
    if (hasVoted) {
      throw new Error('You have already voted in this election.');
    }
    const newVote: Vote = {
      id: `v${Date.now()}`,
      studentId,
      electionId,
      candidateId,
    };
    votesDB.push(newVote);
    saveToStorage('votes', votesDB);
    return newVote;
  },
  
  getVotesByStudent: async(studentId: string): Promise<Vote[]> => {
    return votesDB.filter(v => v.studentId === studentId);
  },

  getElectionResults: async (electionId: string): Promise<VoteResult[]> => {
    const votesForElection = votesDB.filter(v => v.electionId === electionId);
    const candidatesForElection = candidatesDB.filter(c => c.electionId === electionId);

    const results: Record<string, number> = {};
    votesForElection.forEach(vote => {
      results[vote.candidateId] = (results[vote.candidateId] || 0) + 1;
    });

    return candidatesForElection.map(candidate => ({
      candidateId: candidate.id,
      candidateName: candidate.name,
      voteCount: results[candidate.id] || 0,
    })).sort((a, b) => b.voteCount - a.voteCount);
  },
};
