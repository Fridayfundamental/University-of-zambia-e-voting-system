import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Election } from '../../types';
import Header from '../../components/common/Header';
import { useAuth } from '../../hooks/useAuth';

const StudentDashboard: React.FC = () => {
  const [elections, setElections] = useState<Election[]>([]);
  const [votedElections, setVotedElections] = useState<Set<string>>(new Set());
  const { user } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      const electionData = await api.getElections();
      setElections(electionData);
      if(user) {
        const userVotes = await api.getVotesByStudent(user.id);
        setVotedElections(new Set(userVotes.map(v => v.electionId)));
      }
    };
    fetchData();
  }, [user]);

  const getStatusChip = (status: Election['status']) => {
    switch (status) {
      case 'Ongoing':
        return <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-200 rounded-full">{status}</span>;
      case 'Upcoming':
        return <span className="px-2 py-1 text-xs font-semibold text-yellow-800 bg-yellow-200 rounded-full">{status}</span>;
      case 'Completed':
        return <span className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-200 rounded-full">{status}</span>;
      default:
        return null;
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
      <Header />
      <main className="container mx-auto p-8">
        <h1 className="text-3xl font-bold mb-6 text-slate-800 dark:text-slate-100">Elections</h1>
        <div className="space-y-6">
          {elections.length > 0 ? elections.map((election) => (
            <div key={election.id} className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50 flex items-center gap-3">
                  {election.title}
                  {getStatusChip(election.status)}
                </h2>
                <p className="text-slate-600 dark:text-slate-400 mt-1">{election.description}</p>
                <p className="text-sm text-slate-500 mt-2">
                  {new Date(election.startDate).toLocaleDateString()} - {new Date(election.endDate).toLocaleDateString()}
                </p>
              </div>
              <div>
                {election.status === 'Ongoing' && (
                  votedElections.has(election.id) ? (
                    <span className="text-green-600 font-semibold">Voted</span>
                  ) : (
                    <Link
                      to={`/student/vote/${election.id}`}
                      className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors"
                    >
                      Vote Now
                    </Link>
                  )
                )}
                 {election.status === 'Completed' && (
                  <span className="text-slate-500 font-semibold">Voting Ended</span>
                )}
                 {election.status === 'Upcoming' && (
                  <span className="text-slate-500 font-semibold">Voting Starts Soon</span>
                )}
              </div>
            </div>
          )) : (
            <p>No elections available at the moment.</p>
          )}
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
