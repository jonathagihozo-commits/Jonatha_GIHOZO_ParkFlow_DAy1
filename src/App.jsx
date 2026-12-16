import { useState } from 'react';
import { INITIAL_SLOTS, INITIAL_SESSIONS } from './data/mockData';
import Login from './components/Login';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import VehicleEntry from './components/VehicleEntry';
import ActiveSessions from './components/ActiveSessions';
import Reports from './components/Reports';

export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [slots, setSlots] = useState(INITIAL_SLOTS);
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [preselectedSlot, setPreselectedSlot] = useState('A01');

  const handleSelectAvailableSlot = (slotId) => {
    setPreselectedSlot(slotId);
    setActiveTab('entry');
  };

  const handleRegisterSuccess = (newTicket) => {
    setSlots((prev) =>
      prev.map((s) =>
        s.id === newTicket.slot ? { ...s, status: 'OCCUPIED', plate: newTicket.plate } : s
      )
    );
    setSessions((prev) => [newTicket, ...prev]);
  };

  if (!user) {
    return (
      <Login
        onLogin={(loggedUser) => {
          setUser(loggedUser);
          setActiveTab('dashboard');
        }}
      />
    );
  }

  return (
    <div>
      <Navbar
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        sessionCount={sessions.length}
        onLogout={() => setUser(null)}
      />

      <main className="container">
        {(activeTab === 'dashboard' || activeTab === 'slots') && (
          <Dashboard
            slots={slots}
            activeSessionsCount={sessions.length}
            onSelectAvailableSlot={handleSelectAvailableSlot}
          />
        )}
        {activeTab === 'entry' && (
          <VehicleEntry
            slots={slots}
            sessions={sessions}
            preselectedSlot={preselectedSlot}
            onRegisterSuccess={handleRegisterSuccess}
          />
        )}
        {activeTab === 'sessions' && <ActiveSessions sessions={sessions} />}
        {activeTab === 'reports' && <Reports sessions={sessions} slots={slots} />}
      </main>
    </div>
  );
}
