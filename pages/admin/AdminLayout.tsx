import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import Header from '../../components/common/Header';
import AdminDashboard from './AdminDashboard';
import ManageElections from './ManageElections';
import ElectionResults from './ElectionResults';
import { HomeIcon, PlusCircleIcon, BarChartIcon } from '../../components/icons';

const AdminLayout: React.FC = () => {
  const location = useLocation();

  const navLinks = [
    { to: '/admin', text: 'Dashboard', icon: <HomeIcon className="w-5 h-5" /> },
    { to: '/admin/manage-elections', text: 'Manage Elections', icon: <PlusCircleIcon className="w-5 h-5" /> },
    { to: '/admin/results', text: 'Results', icon: <BarChartIcon className="w-5 h-5" /> },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <div className="flex flex-1">
        <aside className="w-64 bg-white dark:bg-slate-800 shadow-md">
          <nav className="p-4">
            <ul>
              {navLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className={`flex items-center gap-3 px-4 py-2 my-1 rounded-md transition-colors ${
                      location.pathname === link.to
                        ? 'bg-blue-500 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {link.icon}
                    <span>{link.text}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <main className="flex-1 p-8 bg-slate-100 dark:bg-slate-950 overflow-auto">
          <Routes>
            <Route path="/" element={<AdminDashboard />} />
            <Route path="/manage-elections" element={<ManageElections />} />
            <Route path="/results" element={<ElectionResults />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
