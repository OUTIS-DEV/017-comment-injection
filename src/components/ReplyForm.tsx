import { useState, type FormEvent } from 'react';
import { COMMENT_FORMATTING_HELP, MAX_COMMENT_LENGTH } from '../../shared/limits';
import type { TicketComment } from '../../shared/types';
import { postReply } from '../api/client';

type Props = { ticketId: string; onPosted: (comment: TicketComment) => void };

export function ReplyForm({ ticketId, onPosted }: Props) {
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    setError(null);
    try {
      onPosted(await postReply(ticketId, body));
      setBody('');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'The reply could not be sent.');
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="reply" onSubmit={onSubmit}>
      <label htmlFor="reply-body">Reply to the customer</label>
      <textarea
        id="reply-body"
        value={body}
        maxLength={MAX_COMMENT_LENGTH}
        rows={4}
        onChange={(event) => setBody(event.target.value)}
      />
      <p className="hint">You can use {COMMENT_FORMATTING_HELP}.</p>
      {error && <p role="alert" className="error">{error}</p>}
      <button type="submit" disabled={sending || body.trim() === ''}>{sending ? 'Sending…' : 'Send reply'}</button>
    </form>
  );
}
