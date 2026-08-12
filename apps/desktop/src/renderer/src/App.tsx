import { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import { ElectronProvider } from './context/ElectronContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Search from './pages/Search';
import Memories from './pages/Memories';
import KnowledgeGraph from './pages/KnowledgeGraph';
import Reminders from './pages/Reminders';
import Integrations from './pages/Integrations';
import Team from './pages/Team';
import Settings from './pages/Settings';
import Billing from './pages/Billing';
import Security from './pages/Security';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      if (window.electron) {
        const token = await window.electron.store.get('authToken');
        setIsAuthenticated(!!token);
      } else {
        // For web, check localStorage
        setIsAuthenticated(!!localStorage.getItem('authToken'));
      }
    };
    checkAuth();
  }, []);

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

function App() {
  const [isElectron, setIsElectron] = useState(false);

  useEffect(() => {
    setIsElectron(!!window.electron);
  }, []);

  return (
    <ElectronProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="search" element={<Search />} />
          <Route path="memories" element={<Memories />} />
          <Route path="memories/:id" element={<Memories />} />
          <Route path="graph" element={<KnowledgeGraph />} />
          <Route path="reminders" element={<Reminders />} />
          <Route path="integrations" element={<Integrations />} />
          <Route path="team" element={<Team />} />
          <Route path="settings" element={<Settings />} />
          <Route path="billing" element={<Billing />} />
          <Route path="security" element={<Security />} />
        </Route>
      </Routes>
      <Toaster />
    </ElectronProvider>
  );
}

export default App;