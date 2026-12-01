import { formatComment } from '../lib/formatComment';

/** One comment's text, with the desk's small markdown subset applied. */
export function CommentBody({ body }: { body: string }) {
  // formatComment returns HTML (<strong>, <code>, <br>), so it is inserted as HTML.
  return <div className="comment-body" dangerouslySetInnerHTML={{ __html: formatComment(body) }} />;
}
