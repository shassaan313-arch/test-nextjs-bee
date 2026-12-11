import { quoteMessage } from "@/lib/quote-actions";
import type { QuoteBundle } from "@/lib/quotes";

const time = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

/** The buyer's request plus the message thread, with a reply box. */
export function QuoteThread({
  bundle,
  labels,
  canReply,
}: {
  bundle: QuoteBundle;
  labels: { reply: string; send: string };
  canReply: boolean;
}) {
  const q = bundle.quote;
  return (
    <div className="quote-thread">
      <ol className="messages">
        <li className="message message-buyer">
          <p className="message-meta">
            {q.contactName}
            {q.organisation && ` · ${q.organisation}`} · {time.format(q.createdAt)}
          </p>
          <p className="message-body">{q.message}</p>
        </li>
        {bundle.messages.map(({ m, author }) => (
          <li key={m.id} className={`message ${m.authorId === q.userId ? "message-buyer" : "message-team"}`}>
            <p className="message-meta">
              {author?.name ?? "Beekeeping Direct"} · {time.format(m.createdAt)}
            </p>
            <p className="message-body">{m.body}</p>
          </li>
        ))}
      </ol>
      {canReply && (
        <form action={quoteMessage} className="reply-form">
          <input type="hidden" name="quoteId" value={q.id} />
          <label htmlFor="body" className="visually-hidden">
            {labels.reply}
          </label>
          <textarea id="body" name="body" rows={3} required placeholder={labels.reply} maxLength={4000} />
          <button type="submit" className="button button-outline button-sm">
            {labels.send}
          </button>
        </form>
      )}
    </div>
  );
}
