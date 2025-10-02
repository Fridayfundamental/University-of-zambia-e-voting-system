import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Election } from '../../types';

const AdminDashboard: React.FC = () => {
  const [elections, setElections] = useState<Election[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchElections = async () => {
      setLoading(true);
      const data = await api.getElections();
      setElections(data);
      setLoading(false);
    };
    fetchElections();
  }, []);

  const getStatusCounts = () => {
    return elections.reduce((acc, election) => {
      acc[election.status] = (acc[election.status] || 0) + 1;
      return acc;
    }, {} as Record<Election['status'], number>);
  };

  const counts = getStatusCounts();

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6 text-slate-800 dark:text-slate-100">Admin Dashboard</h1>
      {loading ? (
        <p>Loading dashboard...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200">Total Elections</h2>
            <p className="text-4xl font-bold text-blue-500 mt-2">{elections.length}</p>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200">Ongoing Elections</h2>
            <p className="text-4xl font-bold text-green-500 mt-2">{counts.Ongoing || 0}</p>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200">Upcoming Elections</h2>
            <p className="text-4xl font-bold text-yellow-500 mt-2">{counts.Upcoming || 0}</p>
          </div>
           <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200">Completed Elections</h2>
            <p className="text-4xl font-bold text-gray-500 mt-2">{counts.Completed || 0}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
