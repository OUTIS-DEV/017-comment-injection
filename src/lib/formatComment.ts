/**
 * Turns a comment into the HTML the thread shows. Agents and customers can use
 * a little markdown: **bold**, `code` and line breaks.
 */
export function formatComment(body: string): string {
  return body
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`\n]+)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>');
}
