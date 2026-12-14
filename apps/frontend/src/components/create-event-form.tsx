"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createEvent } from "@/lib/api";

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 30;

export function CreateEventForm() {
  const router = useRouter();
  const [organizerName, setOrganizerName] = useState("");
  const [title, setTitle] = useState("");
  const [options, setOptions] = useState<string[]>(["", ""]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filled = options.filter(Boolean);
  const distinctCount = new Set(filled).size;
  const canSubmit = organizerName.trim() !== "" && distinctCount >= MIN_OPTIONS && !submitting;

  const setOption = (index: number, value: string) =>
    setOptions((current) => current.map((option, i) => (i === index ? value : option)));

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const created = await createEvent({
        title: title.trim(),
        organizerName: organizerName.trim(),
        options: [...new Set(filled)].map((value) => new Date(value).toISOString()),
      });
      router.push(`/e/${created.id}`);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not create the event");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <h1>Plan a hangout</h1>
      <p>Pick a few dates and times, then share the link so everyone can vote.</p>
      <p>
        <label htmlFor="organizer">Your name</label>
        <br />
        <input
          id="organizer"
          value={organizerName}
          onChange={(e) => setOrganizerName(e.target.value)}
          maxLength={60}
          required
        />
      </p>
      <p>
        <label htmlFor="title">What are we doing? (optional)</label>
        <br />
        <input
          id="title"
          value={title}
          placeholder="Board games night"
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
        />
      </p>
      <fieldset>
        <legend>Date &amp; time options (at least {MIN_OPTIONS})</legend>
        {options.map((value, index) => (
          <div key={index}>
            <input
              type="datetime-local"
              aria-label={`Option ${index + 1}`}
              value={value}
              onChange={(e) => setOption(index, e.target.value)}
            />
            {options.length > MIN_OPTIONS && (
              <button
                type="button"
                aria-label={`Remove option ${index + 1}`}
                onClick={() => setOptions((current) => current.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            )}
          </div>
        ))}
        {options.length < MAX_OPTIONS && (
          <button type="button" onClick={() => setOptions((current) => [...current, ""])}>
            Add option
          </button>
        )}
      </fieldset>
      {error && <p role="alert">{error}</p>}
      <p>
        <button type="submit" disabled={!canSubmit}>
          {submitting ? "Creating…" : "Create event"}
        </button>
      </p>
    </form>
  );
}
