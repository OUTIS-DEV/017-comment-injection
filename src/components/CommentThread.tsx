import type { TicketComment } from '../../shared/types';
import { formatTime } from '../lib/time';
import { CommentBody } from './CommentBody';

export function CommentThread({ comments }: { comments: TicketComment[] }) {
  return (
    <ol className="thread" aria-label="Conversation">
      {comments.map((comment) => (
        <li key={comment.id} className={`comment comment-${comment.author.kind}`} data-comment-id={comment.id}>
          <header>
            <strong className="comment-author">{comment.author.name}</strong>
            <span className="comment-kind">{comment.author.kind === 'agent' ? 'Agent' : 'Customer'}</span>
            <time dateTime={comment.createdAt}>{formatTime(comment.createdAt)}</time>
          </header>
          <CommentBody body={comment.body} />
        </li>
      ))}
    </ol>
  );
}
