import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import { ElectronProvider } from './context/ElectronContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Search from './pages/Search';
import Memories from './pages/Memories';
import KnowledgeGraph from './pages/KnowledgeGraph';
import Reminders from './pages/Reminders';
import Integrations from './pages/Integrations';
import Team from './pages/Team';
import Settings from './pages/Settings';

function App() {
  const [isElectron, setIsElectron] = useState(false);

  useEffect(() => {
    setIsElectron(!!window.electron);
  }, []);

  return (
    <ElectronProvider>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="search" element={<Search />} />
          <Route path="memories" element={<Memories />} />
          <Route path="memories/:id" element={<Memories />} />
          <Route path="graph" element={<KnowledgeGraph />} />
          <Route path="reminders" element={<Reminders />} />
          <Route path="integrations" element={<Integrations />} />
          <Route path="team" element={<Team />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
      <Toaster position="top-right" />
    </ElectronProvider>
  );
}

export default App;