/*
 * src/api.ts
 */

import { getConfig } from './config';

export interface Reminder {
  id: string;
  title: string;
  description: string;
  eventDate: string;
  reminderDates: string[];
  nextReminderAt: string | null;
  notificationTypes: string[];
  sentDates: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ListResponse {
  total: number;
  activeCount: number;
  page: number;
  limit: number;
  reminders: Reminder[];
}

export interface CreateInput {
  title: string;
  description?: string;
  eventDate: string;
  notificationTypes?: string[];
}

export interface UpdateInput {
  title?: string;
  description?: string;
  eventDate?: string;
  notificationTypes?: string[];
}

interface ApiResponse {
  error?: string;
  [key: string]: unknown;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const cfg = getConfig();
  if (!cfg.token) {
    console.error('Error: No API token. Run: inxdays auth <token>');
    process.exit(1);
  }

  const url = `${cfg.apiUrl}${path}`;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${cfg.token}`,
    'Content-Type': 'application/json',
  };

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = (await res.json().catch(() => ({}))) as ApiResponse;

  if (!res.ok) {
    console.error(`Error (${res.status}): ${data.error || res.statusText}`);
    process.exit(1);
  }

  return data as unknown as T;
}

export async function listReminders(
  page = 1,
  limit = 20,
  search = ''
): Promise<ListResponse> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    search,
  });
  return request<ListResponse>('GET', `/reminder?${params}`);
}

export async function createReminder(input: CreateInput): Promise<Reminder> {
  return request<Reminder>('POST', '/reminder', input);
}

export async function getReminder(id: string): Promise<Reminder> {
  return request<Reminder>('GET', `/reminder/${id}`);
}

export async function updateReminder(
  id: string,
  input: UpdateInput
): Promise<Reminder> {
  return request<Reminder>('PUT', `/reminder/${id}`, input);
}

export async function deleteReminder(id: string): Promise<{ ok: boolean }> {
  return request<{ ok: boolean }>('DELETE', `/reminder/${id}`);
}
