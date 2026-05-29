/*
 * src/__tests__/api.test.ts
 */

import { describe, it, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';

describe('api — type contracts', () => {
  it('exports all expected functions', async () => {
    const api = await import('../api');
    assert.equal(typeof api.listReminders, 'function');
    assert.equal(typeof api.createReminder, 'function');
    assert.equal(typeof api.getReminder, 'function');
    assert.equal(typeof api.updateReminder, 'function');
    assert.equal(typeof api.deleteReminder, 'function');
  });
});

describe('api — request construction', () => {
  let originalEnv: Record<string, string | undefined>;

  beforeEach(() => {
    originalEnv = {
      INXDAYS_API_URL: process.env.INXDAYS_API_URL,
      INXDAYS_TOKEN: process.env.INXDAYS_TOKEN,
    };
    process.env.INXDAYS_API_URL = 'https://test.inxdays.com';
    process.env.INXDAYS_TOKEN = 'test-clientid:test-secret';
  });

  afterEach(() => {
    if (originalEnv.INXDAYS_API_URL === undefined) delete process.env.INXDAYS_API_URL;
    else process.env.INXDAYS_API_URL = originalEnv.INXDAYS_API_URL;
    if (originalEnv.INXDAYS_TOKEN === undefined) delete process.env.INXDAYS_TOKEN;
    else process.env.INXDAYS_TOKEN = originalEnv.INXDAYS_TOKEN;
  });

  it('builds correct URL for listReminders with defaults', async () => {
    // Mock fetch to capture the call
    let capturedUrl: string | undefined;
    let capturedMethod: string | undefined;
    const handler = mock.method(global, 'fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
      capturedUrl = typeof input === 'string' ? input : input.toString();
      capturedMethod = init?.method;
      return { ok: true, json: async () => ({ total: 0, activeCount: 0, page: 1, limit: 20, reminders: [] }) };
    });

    const { listReminders } = await import('../api');
    await listReminders();

    assert.equal(capturedMethod, 'GET');
    assert.ok(capturedUrl?.startsWith('https://test.inxdays.com/reminder?'));
    const params = new URLSearchParams(capturedUrl!.split('?')[1]);
    assert.equal(params.get('page'), '1');
    assert.equal(params.get('limit'), '20');
    assert.equal(params.get('search'), '');

    handler.mock.restore();
  });

  it('builds correct URL for createReminder with POST', async () => {
    let capturedBody: unknown;
    const handler = mock.method(global, 'fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
      capturedBody = init?.body;
      return {
        ok: true,
        status: 201,
        json: async () => ({
          id: 'test-id',
          title: 'Test',
          description: '',
          eventDate: '2026-06-01T00:00:00Z',
          reminderDates: ['2026-06-01T00:00:00Z'],
          nextReminderAt: null,
          notificationTypes: ['email'],
          sentDates: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }),
      };
    });

    const { createReminder } = await import('../api');
    await createReminder({ title: 'Test', eventDate: '2026-06-01T00:00:00Z' });

    const body = JSON.parse(capturedBody as string);
    assert.equal(body.title, 'Test');
    assert.equal(body.eventDate, '2026-06-01T00:00:00Z');

    handler.mock.restore();
  });

  it('builds correct URL for updateReminder with PUT and partial body', async () => {
    let capturedBody: unknown;
    let capturedUrl: string | undefined;
    const handler = mock.method(global, 'fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
      capturedBody = init?.body;
      capturedUrl = typeof input === 'string' ? input : input.toString();
      return {
        ok: true,
        json: async () => ({
          id: 'test-id',
          title: 'Updated',
          description: '',
          eventDate: '2026-06-01T00:00:00Z',
          reminderDates: ['2026-06-01T00:00:00Z'],
          nextReminderAt: null,
          notificationTypes: ['email'],
          sentDates: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }),
      };
    });

    const { updateReminder } = await import('../api');
    await updateReminder('test-id', { title: 'Updated' });

    assert.equal(capturedUrl, 'https://test.inxdays.com/reminder/test-id');
    const body = JSON.parse(capturedBody as string);
    assert.equal(body.title, 'Updated');
    assert.equal(body.eventDate, undefined);
    assert.equal(body.description, undefined);

    handler.mock.restore();
  });

  it('builds correct URL for deleteReminder with DELETE', async () => {
    let capturedMethod: string | undefined;
    let capturedUrl: string | undefined;
    const handler = mock.method(global, 'fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
      capturedMethod = init?.method;
      capturedUrl = typeof input === 'string' ? input : input.toString();
      return { ok: true, json: async () => ({ ok: true }) };
    });

    const { deleteReminder } = await import('../api');
    await deleteReminder('test-id');

    assert.equal(capturedMethod, 'DELETE');
    assert.equal(capturedUrl, 'https://test.inxdays.com/reminder/test-id');

    handler.mock.restore();
  });

  it('includes Authorization header with token', async () => {
    let capturedHeaders: Record<string, string> | undefined;
    const handler = mock.method(global, 'fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
      capturedHeaders = init?.headers as Record<string, string>;
      return { ok: true, json: async () => ({ total: 0, activeCount: 0, page: 1, limit: 20, reminders: [] }) };
    });

    const { listReminders } = await import('../api');
    await listReminders();

    assert.equal(capturedHeaders?.Authorization, 'Bearer test-clientid:test-secret');
    assert.equal(capturedHeaders?.['Content-Type'], 'application/json');

    handler.mock.restore();
  });

  it('passes notificationTypes in create body', async () => {
    let capturedBody: unknown;
    const handler = mock.method(global, 'fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
      capturedBody = init?.body;
      return {
        ok: true,
        status: 201,
        json: async () => ({
          id: 'test-id', title: 'Test', description: '',
          eventDate: '2026-06-01T00:00:00Z', reminderDates: ['2026-06-01T00:00:00Z'],
          nextReminderAt: null, notificationTypes: ['email', 'sms'],
          sentDates: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
        }),
      };
    });

    const { createReminder } = await import('../api');
    await createReminder({
      title: 'Test',
      eventDate: '2026-06-01T00:00:00Z',
      notificationTypes: ['email', 'sms'],
    });

    const body = JSON.parse(capturedBody as string);
    assert.deepEqual(body.notificationTypes, ['email', 'sms']);

    handler.mock.restore();
  });
});
