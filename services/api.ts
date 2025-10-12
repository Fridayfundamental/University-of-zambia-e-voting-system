
import { User, Election, Candidate, Vote, ElectionStatus, VoteResult, Position, PositionResult, Voter } from '../types';

const MOCK_ADMIN_USER: User = { id: 'u1', username: 'admin', role: 'admin' };

const MOCK_ELECTIONS: Election[] = [
  { id: 'e1', title: 'Student Council Election', description: 'Elect the next student council.', startDate: '2024-08-01', endDate: '2024-08-10', status: 'Completed', imageUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
  { id: 'e2', title: 'Class Representative Election', description: 'Choose your class representative for the new semester.', startDate: '2024-09-01', endDate: '2024-09-05', status: 'Ongoing', imageUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
  { id: 'e3', title: 'Sports Club Captain', description: 'Vote for the captain of the sports club.', startDate: '2025-02-10', endDate: '2025-02-15', status: 'Upcoming', imageUrl: 'https://images.unsplash.com/photo-1565982239339-43c2c7a45c84?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
];

const MOCK_POSITIONS: Position[] = [
  { id: 'p1', name: 'President', electionId: 'e1' },
  { id: 'p2', name: 'Vice President', electionId: 'e1' },
  { id: 'p3', name: 'Class Rep', electionId: 'e2' },
  { id: 'p4', name: 'Sports Captain', electionId: 'e3' },
];

const MOCK_CANDIDATES: Candidate[] = [
  { id: 'c1', name: 'Alice Johnson', positionId: 'p1', imageUrl: 'https://i.pravatar.cc/150?u=alice', manifesto: 'I promise to improve campus life, increase student funding for clubs, and ensure our voices are heard by the administration. My key initiatives include weekly town halls, a revised budget for extracurriculars, and a new mentorship program connecting seniors with freshmen.' },
  { id: 'c2', name: 'Bob Smith', positionId: 'p1', imageUrl: 'https://i.pravatar.cc/150?u=bob', manifesto: 'My focus is on academic excellence, better library resources, and creating more opportunities for student research. I will work to extend library hours during exams, lobby for more digital journal subscriptions, and establish a fund for undergraduate research projects.' },
  { id: 'c11', name: 'Eve Williams', positionId: 'p2', imageUrl: 'https://i.pravatar.cc/150?u=eve', manifesto: 'I will work tirelessly to support the president and bring new social events to campus, including monthly movie nights, an expanded club fair, and a university-wide talent show.' },
  { id: 'c12', name: 'Frank Miller', positionId: 'p2', imageUrl: 'https://i.pravatar.cc/150?u=frank', manifesto: 'My platform is based on transparency, financial responsibility, and a commitment to serving every student. I will publish monthly budget reports and hold open office hours to address student concerns directly.' },
  { id: 'c3', name: 'Charlie Brown', positionId: 'p3', imageUrl: 'https://i.pravatar.cc/150?u=charlie', manifesto: 'As your class rep, I will ensure clear communication between students and faculty. I plan to create a class newsletter and hold regular feedback sessions to address academic issues promptly.' },
  { id: 'c4', name: 'Diana Prince', positionId: 'p3', imageUrl: 'https://i.pravatar.cc/150?u=diana', manifesto: 'I will advocate for a fair workload and better access to course materials for everyone. My goal is to work with professors to ensure all required texts are available through the library.' },
  { id: 'c5', name: 'Ethan Hunt', positionId: 'p4', imageUrl: 'https://i.pravatar.cc/150?u=ethan', manifesto: 'I will lead our sports club to victory and ensure every member has the equipment they need to succeed. I will focus on fundraising for new gear and organizing more competitive matches.' },
];

const MOCK_VOTERS: Voter[] = [
    { id: 'voter1', electionId: 'e1', studentId: '202012345', passcode: 'ABC-123', hasVoted: true },
    { id: 'voter2', electionId: 'e2', studentId: '202198765', passcode: 'XYZ-789', hasVoted: false },
    { id: 'voter3', electionId: 'e2', studentId: '202211223', passcode: 'QWE-456', hasVoted: false },
];

const MOCK_VOTES: Vote[] = [
    {id: 'v1', studentId: '202012345', electionId: 'e1', positionId: 'p1', candidateId: 'c1'},
    {id: 'v2', studentId: '202012345', electionId: 'e1', positionId: 'p2', candidateId: 'c12'},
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

let electionsDB = getFromStorage('elections', MOCK_ELECTIONS);
let positionsDB = getFromStorage('positions', MOCK_POSITIONS);
let candidatesDB = getFromStorage('candidates', MOCK_CANDIDATES);
let votesDB = getFromStorage('votes', MOCK_VOTES);
let votersDB = getFromStorage('voters', MOCK_VOTERS);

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
    if (password !== 'password' || username !== 'admin') return null;
    return MOCK_ADMIN_USER;
  },

  authenticateVoter: async (studentId: string, passcode: string): Promise<User | null> => {
    const voter = votersDB.find(v => 
        v.studentId === studentId && 
        v.passcode === passcode
    );

    if (!voter) {
        throw new Error("Invalid Student ID or Passcode.");
    }
    if (voter.hasVoted) {
        throw new Error("This passcode has already been used to vote.");
    }
    
    const election = electionsDB.find(e => e.id === voter.electionId);
    if (!election || updateElectionStatus(election) !== 'Ongoing') {
        throw new Error("The election associated with this passcode is not currently active.");
    }
    
    return { 
        id: voter.studentId, 
        username: voter.studentId, 
        role: 'student', 
        electionId: voter.electionId,
        studentId: voter.studentId,
    };
  },

  getVotersForElection: async (electionId: string): Promise<Voter[]> => {
    return votersDB.filter(v => v.electionId === electionId);
  },

  addVoter: async (electionId: string, studentId: string): Promise<Voter> => {
    if (!studentId?.trim()) {
        throw new Error("Student ID cannot be empty.");
    }
    const existingVoter = votersDB.find(v => v.electionId === electionId && v.studentId === studentId.trim());
    if (existingVoter) {
        throw new Error(`Student ID ${studentId} is already registered for this election.`);
    }

    const passcode = `${Math.random().toString(36).substring(2, 5).toUpperCase()}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`;
    const newVoter: Voter = {
        id: `voter-${Date.now()}-${studentId}`,
        electionId,
        studentId: studentId.trim(),
        passcode,
        hasVoted: false,
    };
    votersDB.push(newVoter);
    saveToStorage('voters', votersDB);
    return newVoter;
  },

  batchAddVoters: async (electionId: string, studentIds: string[]): Promise<{success: number, skipped: number}> => {
    let success = 0;
    let skipped = 0;
    
    const existingStudentIds = new Set(
        votersDB.filter(v => v.electionId === electionId).map(v => v.studentId)
    );

    studentIds.forEach(studentId => {
        if (!studentId || existingStudentIds.has(studentId)) {
            skipped++;
            return;
        }
        
        const passcode = `${Math.random().toString(36).substring(2, 5).toUpperCase()}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`;
        const newVoter: Voter = {
            id: `voter-${Date.now()}-${studentId}`,
            electionId,
            studentId,
            passcode,
            hasVoted: false,
        };
        votersDB.push(newVoter);
        existingStudentIds.add(studentId); // Add to set to handle duplicates within the same file
        success++;
    });

    saveToStorage('voters', votersDB);
    return { success, skipped };
  },

  getElections: async (): Promise<Election[]> => {
    const updatedElections = electionsDB.map(e => ({ ...e, status: updateElectionStatus(e) }));
    if (JSON.stringify(updatedElections) !== JSON.stringify(electionsDB)) {
        electionsDB = updatedElections;
        saveToStorage('elections', updatedElections);
    }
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
      status: 'Upcoming', 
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
      electionsDB = electionsDB.filter(e => e.id !== id);
      const positionsToDelete = positionsDB.filter(p => p.electionId === id);
      positionsToDelete.forEach(p => {
          candidatesDB = candidatesDB.filter(c => c.positionId !== p.id);
      });
      positionsDB = positionsDB.filter(p => p.electionId !== id);
      votersDB = votersDB.filter(v => v.electionId !== id);

      saveToStorage('elections', electionsDB);
      saveToStorage('positions', positionsDB);
      saveToStorage('candidates', candidatesDB);
      saveToStorage('voters', votersDB);
  },
  
  getPositions: async (electionId: string): Promise<Position[]> => {
    return positionsDB.filter(p => p.electionId === electionId);
  },

  addPosition: async (electionId: string, name: string): Promise<Position> => {
    const newPosition: Position = {
        id: `p${Date.now()}`,
        name,
        electionId
    };
    positionsDB.push(newPosition);
    saveToStorage('positions', positionsDB);
    return newPosition;
  },

  deletePosition: async (positionId: string): Promise<void> => {
    positionsDB = positionsDB.filter(p => p.id !== positionId);
    candidatesDB = candidatesDB.filter(c => c.positionId !== positionId);
    saveToStorage('positions', positionsDB);
    saveToStorage('candidates', candidatesDB);
  },

  getCandidates: async (positionId: string): Promise<Candidate[]> => {
    return candidatesDB.filter(c => c.positionId === positionId);
  },

  addCandidate: async (positionId: string, data: Omit<Candidate, 'id' | 'positionId'>): Promise<Candidate> => {
    const newCandidate: Candidate = {
        ...data,
        id: `c${Date.now()}`,
        positionId
    };
    candidatesDB.push(newCandidate);
    saveToStorage('candidates', candidatesDB);
    return newCandidate;
  },

  updateCandidate: async (candidateId: string, data: Partial<Omit<Candidate, 'id' | 'positionId'>>): Promise<Candidate | null> => {
      const index = candidatesDB.findIndex(c => c.id === candidateId);
      if (index === -1) return null;
      candidatesDB[index] = { ...candidatesDB[index], ...data };
      saveToStorage('candidates', candidatesDB);
      return candidatesDB[index];
  },
  
  deleteCandidate: async (candidateId: string): Promise<void> => {
    candidatesDB = candidatesDB.filter(c => c.id !== candidateId);
    saveToStorage('candidates', candidatesDB);
  },

  castVote: async (studentId: string, electionId: string, votes: { positionId: string, candidateId: string }[]): Promise<void> => {
    const voterIndex = votersDB.findIndex(v => v.studentId === studentId && v.electionId === electionId);
    if (voterIndex === -1) {
      throw new Error("Voter not found.");
    }
    if (votersDB[voterIndex].hasVoted) {
      throw new Error('You have already voted in this election.');
    }

    votes.forEach(vote => {
        const newVote: Vote = {
          id: `v${Date.now()}-${vote.positionId}`,
          studentId,
          electionId,
          positionId: vote.positionId,
          candidateId: vote.candidateId,
        };
        votesDB.push(newVote);
    });
    
    votersDB[voterIndex].hasVoted = true;

    saveToStorage('votes', votesDB);
    saveToStorage('voters', votersDB);
  },
  
  getVotesByStudent: async(studentId: string): Promise<Vote[]> => {
    return votesDB.filter(v => v.studentId === studentId);
  },

  getElectionResults: async (electionId: string): Promise<PositionResult[]> => {
    const positionsForElection = positionsDB.filter(p => p.electionId === electionId);
    const votesForElection = votesDB.filter(v => v.electionId === electionId);

    return positionsForElection.map(position => {
      const candidatesForPosition = candidatesDB.filter(c => c.positionId === position.id);
      const votesForPosition = votesForElection.filter(v => v.positionId === position.id);

      const results: Record<string, number> = {};
      votesForPosition.forEach(vote => {
        results[vote.candidateId] = (results[vote.candidateId] || 0) + 1;
      });

      const positionVoteResults: VoteResult[] = candidatesForPosition.map(candidate => ({
        candidateId: candidate.id,
        candidateName: candidate.name,
        voteCount: results[candidate.id] || 0,
      })).sort((a, b) => b.voteCount - a.voteCount);

      return {
        positionId: position.id,
        positionName: position.name,
        results: positionVoteResults,
      };
    });
  },
};