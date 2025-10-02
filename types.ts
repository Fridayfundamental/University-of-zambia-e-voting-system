
export interface User {
  id: string;
  username: string;
  role: 'admin' | 'student';
}

export interface Candidate {
  id: string;
  name: string;
  electionId: string;
}

export type ElectionStatus = 'Upcoming' | 'Ongoing' | 'Completed';

export interface Election {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  status: ElectionStatus;
}

export interface Vote {
  id: string;
  studentId: string;
  electionId: string;
  candidateId: string;
}

export interface VoteResult {
  candidateId: string;
  candidateName: string;
  voteCount: number;
}
