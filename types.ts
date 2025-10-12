
export interface User {
  id: string;
  username: string;
  role: 'admin' | 'student';
  // For logged-in students
  electionId?: string;
  studentId?: string;
}

export interface Voter {
  id: string;
  electionId: string;
  studentId: string;
  passcode: string;
  hasVoted: boolean;
}

export interface Position {
  id: string;
  name: string;
  electionId: string;
}

export interface Candidate {
  id: string;
  name: string;
  positionId: string;
  imageUrl: string;
  manifesto: string;
}

export type ElectionStatus = 'Upcoming' | 'Ongoing' | 'Completed';

export interface Election {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  status: ElectionStatus;
  imageUrl?: string;
}

export interface Vote {
  id:string;
  studentId: string; // This is the unique Voter ID (e.g. student number)
  electionId: string;
  positionId: string;
  candidateId: string;
}

export interface VoteResult {
  candidateId: string;
  candidateName: string;
  voteCount: number;
}

export interface PositionResult {
  positionId: string;
  positionName: string;
  results: VoteResult[];
}