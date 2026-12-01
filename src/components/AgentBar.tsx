import type { Agent } from '../../shared/types';
import { navigate } from '../lib/navigation';

export function AgentBar({ agent }: { agent: Agent | null }) {
  return (
    <header className="agent-bar">
      <a href="/" className="brand" onClick={(event) => { event.preventDefault(); navigate('/'); }}>
        Tidewell Broadband · Support desk
      </a>
      <span className="signed-in" aria-live="polite">
        {agent ? <>Signed in as <strong data-testid="agent-name">{agent.displayName}</strong> · {agent.team}</> : 'Signing in…'}
      </span>
    </header>
  );
}
