import { useCallback, useEffect, useState } from 'react';
import { api } from './api/client.js';
import { Navbar } from './components/Navbar.jsx';
import { Footer } from './components/Footer.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { ProgramsPage } from './pages/ProgramsPage.jsx';
import { ApplyPage } from './pages/ApplyPage.jsx';
import { TrackStatusPage } from './pages/TrackStatusPage.jsx';
import { AdminPage } from './pages/AdminPage.jsx';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [programs, setPrograms] = useState([]);
  const [preselectedProgram, setPreselectedProgram] = useState('');
  const [health, setHealth] = useState(null);
  const [backendError, setBackendError] = useState('');

  const loadInitialData = useCallback(async () => {
    try {
      const [healthRes, programsRes] = await Promise.all([api.getHealth(), api.getPrograms()]);
      setHealth(healthRes);
      setPrograms(programsRes.programs || []);
      setBackendError('');
    } catch (err) {
      setBackendError(
        err.message || 'Unable to reach backend API. Make sure the backend server is running.'
      );
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  function handleNavigate(page) {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleApplyForProgram(programCode) {
    setPreselectedProgram(programCode);
    handleNavigate('apply');
  }

  return (
    <div className="app-shell">
      <Navbar activePage={activePage} onNavigate={handleNavigate} health={health} />

      <main className="main-content">
        {backendError && (
          <div className="container" style={{ marginTop: 20 }}>
            <div className="alert alert-error">
              <div>
                <strong>Backend API Unreachable:</strong> {backendError}
              </div>
            </div>
          </div>
        )}

        {activePage === 'home' && (
          <HomePage
            programs={programs}
            onNavigate={handleNavigate}
            onApplyForProgram={handleApplyForProgram}
            health={health}
          />
        )}

        {activePage === 'programs' && (
          <ProgramsPage programs={programs} onApplyForProgram={handleApplyForProgram} />
        )}

        {activePage === 'apply' && (
          <ApplyPage
            programs={programs}
            preselectedProgramCode={preselectedProgram}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'track' && <TrackStatusPage />}

        {activePage === 'admin' && (
          <AdminPage
            programs={programs}
            onProgramsChanged={loadInitialData}
            health={health}
          />
        )}
      </main>

      <Footer collegeName={health?.collegeName} />
    </div>
  );
}
