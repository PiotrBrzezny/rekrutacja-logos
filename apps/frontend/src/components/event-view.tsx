"use client";

import { useEffect, useState } from "react";
import { ApiError, getEvent, submitVote, type HangoutEvent } from "@/lib/api";

const POLL_INTERVAL_MS = 10_000;

const formatter = new Intl.DateTimeFormat(undefined, {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function EventView({ id }: { id: string }) {
  const [event, setEvent] = useState<HangoutEvent | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [voterName, setVoterName] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () =>
      getEvent(id)
        .then(setEvent)
        .catch((error) => {
          if (error instanceof ApiError && error.message === "Event not found") {
            setNotFound(true);
          }
        });
    refresh();
    const timer = setInterval(refresh, POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [id]);

  if (notFound) {
    return (
      <main>
        <h1>Event not found</h1>
        <p>This link looks wrong or the event no longer exists.</p>
      </main>
    );
  }
  if (!event) {
    return <p>Loading…</p>;
  }

  const maxVotes = Math.max(0, ...event.options.map((option) => option.voters.length));
  const canSubmit = voterName.trim() !== "" && selected.size > 0 && !submitting;

  const toggle = (optionId: string, checked: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      if (checked) next.add(optionId);
      else next.delete(optionId);
      return next;
    });

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    try {
      setEvent(await submitVote(id, { voterName: voterName.trim(), optionIds: [...selected] }));
      setMessage("Your vote has been saved");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save your vote");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      <section>
        <h1>{event.title}</h1>
        <p>Organized by {event.organizerName}. Share this link with your friends:</p>
        <input
          readOnly
          value={typeof window === "undefined" ? "" : window.location.href}
          aria-label="Event link"
        />
        <button type="button" onClick={copyLink}>
          {copied ? "Copied" : "Copy link"}
        </button>
      </section>

      <section>
        <form onSubmit={onSubmit}>
          <h2>Vote</h2>
          <p>
            Enter your name and tick every option that works for you. Voting again with the same
            name updates your previous vote.
          </p>
          <p>
            <label htmlFor="voter">Your name</label>
            <br />
            <input
              id="voter"
              value={voterName}
              onChange={(e) => setVoterName(e.target.value)}
              maxLength={60}
              required
            />
          </p>
          <ul>
            {event.options.map((option) => {
              const isBest = option.voters.length > 0 && option.voters.length === maxVotes;
              return (
                <li key={option.id}>
                  <input
                    type="checkbox"
                    id={`option-${option.id}`}
                    checked={selected.has(option.id)}
                    onChange={(e) => toggle(option.id, e.target.checked)}
                  />{" "}
                  <label htmlFor={`option-${option.id}`}>
                    {formatter.format(new Date(option.startsAt))}
                  </label>{" "}
                  ({option.voters.length} {option.voters.length === 1 ? "vote" : "votes"})
                  {isBest && <strong> best</strong>}
                  {option.voters.length > 0 && <div>{option.voters.join(", ")}</div>}
                </li>
              );
            })}
          </ul>
          {message && <p role="status">{message}</p>}
          <button type="submit" disabled={!canSubmit}>
            {submitting ? "Saving…" : "Submit vote"}
          </button>
        </form>
      </section>
    </main>
  );
}
