import { useEffect, useState } from 'react';
import type { Agent } from '../shared/types';
import { getMe } from './api/client';
import { AgentBar } from './components/AgentBar';
import { usePath } from './lib/navigation';
import { InboxPage } from './pages/InboxPage';
import { TicketPage } from './pages/TicketPage';

export function App() {
  const path = usePath();
  const [agent, setAgent] = useState<Agent | null>(null);

  useEffect(() => {
    getMe().then(setAgent, () => setAgent(null));
  }, []);

  const ticketMatch = /^\/tickets\/([^/]+)$/.exec(path);

  return (
    <>
      <AgentBar agent={agent} />
      <main>
        {ticketMatch ? <TicketPage ticketId={decodeURIComponent(ticketMatch[1])} /> : <InboxPage />}
      </main>
    </>
  );
}
