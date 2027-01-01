import assert from 'node:assert/strict';
import { test } from 'node:test';

const saved = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', { value: {
  getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => saved.set(k, v), removeItem: (k: string) => saved.delete(k)
} });
const open = (visit: string) => import(`./mockDataStore.ts?${visit}`) as Promise<typeof import('./mockDataStore.ts')>;

test('what a visitor adds is still there next time, and a sample team says yes', async () => {
  const first = await open('first');
  first.createTaskAttempt({ user_id: first.MY_ID, skill: 'SQL', status: 'attempted' });
  first.sendMessage({ team_id: 'pixel-pirates', sender_id: first.MY_ID, sender_name: 'Me', content: 'hello', is_ai_assisted: false });
  first.requestToJoinTeam('lost-found', first.MY_ID);
  assert.equal(first.getTeam('lost-found')!.member_ids.includes(first.MY_ID), false);

  // The page is closed before the team replies.
  const second = await open('second');
  assert.equal(second.getTaskAttemptsByUser(second.MY_ID)[0].skill, 'SQL');
  assert.equal(second.getMessagesByTeam('pixel-pirates').at(-1)!.content, 'hello');
  assert.equal(second.getTeam('lost-found')!.member_ids.includes(second.MY_ID), true);

  second.resetDemo();
  assert.equal((await open('third')).getTaskAttemptsByUser('you').length, 0);
});

test('unreadable saved data falls back to the samples', async () => {
  saved.set('bytelink_data', '{broken');
  assert.equal((await open('broken')).getEvents().length, 3);
});
