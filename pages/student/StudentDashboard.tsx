
import React, { useEffect, useState } from 'react';
// Fix: Use namespace import for react-router-dom to handle potential module resolution issues.
import * as ReactRouterDOM from 'react-router-dom';
import { api } from '../../services/api';
import { Election } from '../../types';
import Header from '../../components/common/Header';
import { useAuth } from '../../hooks/useAuth';

const StudentDashboard: React.FC = () => {
  const { user } = useAuth();

  // This dashboard is now mostly a fallback. 
  // The primary flow is login -> redirect to vote page.
  // This page can be used to show a "Thank you for voting" message,
  // or list other elections if the system is expanded.
  
  if (user?.electionId) {
      return <ReactRouterDOM.Navigate to={`/student/vote/${user.electionId}`} replace />;
  }

  const [pastElections, setPastElections] = useState<Election[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVotedElections = async () => {
        if (!user || !user.studentId) return;
        setLoading(true);
        // This is a simplified logic. A more robust implementation might fetch
        // all elections the student was eligible for and show their status.
        const allElections = await api.getElections();
        const studentVotes = await api.getVotesByStudent(user.studentId);
        const votedElectionIds = new Set(studentVotes.map(v => v.electionId));
        
        setPastElections(allElections.filter(e => votedElectionIds.has(e.id)));
        setLoading(false);
    }
    fetchVotedElections();
  }, [user])


  const dashboardBannerUrl = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIbGNtcwIQAABtbnRyUkdCIFhZWiAH4gADABQACQAOAB1hY3NwTVNGVAAAAABzYXdzY3RyeIMAAPb3AABo9gAAAAAAAAAAAAAAAAAAAAAAAQBJREFUeNrs/UuSZMuS3UuUVESEVVBDQcAF3JUFRBRw7+6u7h6+u3sBwRURZz929557T0rSlCTlP3P+p/deVVVXV1fLGBEREBEREWl/xR+qkxcQEREp0iAgERERkYqCQERERKRiISASERGRikVAIiIiIhUJgYhIQBw7duzEiROnjh07fvz48UePHj1+/PgBAwYMGDDgxIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ06cOHHixIkTJ0-";

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
      <Header />
      <main className="container mx-auto p-4 sm:p-8">
        <div 
          className="relative rounded-lg shadow-lg overflow-hidden mb-8 h-64 bg-cover bg-center flex items-center justify-center text-center"
          style={{ backgroundImage: `url(${dashboardBannerUrl})`}}
        >
          <div className="absolute inset-0 bg-slate-900 bg-opacity-60"></div>
          <div className="relative z-10 p-4">
              <h1 className="text-4xl font-extrabold text-white">Welcome, {user?.username}</h1>
              <p className="mt-2 text-lg text-slate-200">There are no active elections for you at this time.</p>
          </div>
        </div>

        <h2 className="text-3xl font-bold mb-6 text-slate-800 dark:text-slate-100">Your Voting History</h2>
        <div className="space-y-6">
          {loading ? (
            <p>Loading your voting history...</p>
          ) : pastElections.length > 0 ? pastElections.map((election) => (
            <div key={election.id} className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50 flex items-center gap-3">
                  {election.title}
                </h2>
                <p className="text-slate-600 dark:text-slate-400 mt-1">{election.description}</p>
                 <p className="text-sm text-slate-500 mt-2">
                  Ended: {new Date(election.endDate).toLocaleDateString()}
                </p>
              </div>
              <div>
                <span className="text-green-600 font-semibold px-4 py-2 bg-green-100 dark:bg-green-900/50 rounded-full">Voted</span>
              </div>
            </div>
          )) : (
            <p className="text-slate-500 dark:text-slate-400">You have not voted in any elections yet.</p>
          )}
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
