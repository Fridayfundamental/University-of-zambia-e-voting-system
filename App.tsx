import React from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import AppRouter from './AppRouter';

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <div className="bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-50 min-h-screen font-sans">
          <AppRouter />
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
