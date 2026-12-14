export type TimeOption = {
  id: string;
  startsAt: string;
  voters: string[];
};

export type HangoutEvent = {
  id: string;
  title: string;
  organizerName: string;
  createdAt: string;
  options: TimeOption[];
  voters: string[];
};

export class ApiError extends Error {}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}/api${path}`, {
    ...init,
    headers: { "Content-Type": "application/json" },
  }).catch(() => {
    throw new ApiError("Backend is unavailable");
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(body?.detail ?? `Request failed (${response.status})`);
  }
  return response.json();
}

export function createEvent(input: {
  title: string;
  organizerName: string;
  options: string[];
}) {
  return request<HangoutEvent>("/events", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function getEvent(id: string) {
  return request<HangoutEvent>(`/events/${encodeURIComponent(id)}`);
}

export function submitVote(id: string, input: { voterName: string; optionIds: string[] }) {
  return request<HangoutEvent>(`/events/${encodeURIComponent(id)}/votes`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

