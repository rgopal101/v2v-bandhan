import { test } from 'node:test';
import assert from 'node:assert/strict';
import { corsOrigins, PREVIEW_ORIGIN, EDITOR_PREVIEW_ORIGIN } from '../src/utils/cors.js';

test('allows this project preview to sign in through the live API', () => {
  const origins = corsOrigins('https://v2vbandhan.com');
  assert.ok(origins.includes('https://v2vbandhan.com'));
  assert.ok(origins.includes(PREVIEW_ORIGIN));
});

test('allows the current editor preview to call the live API', () => {
  const origins = corsOrigins('https://v2vbandhan.com');
  assert.ok(origins.includes(EDITOR_PREVIEW_ORIGIN));
});

test('keeps the local default and does not duplicate configured origins', () => {
  assert.deepEqual(corsOrigins(''), ['http://localhost:5173', PREVIEW_ORIGIN, EDITOR_PREVIEW_ORIGIN]);
  assert.deepEqual(corsOrigins(PREVIEW_ORIGIN), [PREVIEW_ORIGIN, EDITOR_PREVIEW_ORIGIN]);
  assert.deepEqual(corsOrigins(EDITOR_PREVIEW_ORIGIN), [EDITOR_PREVIEW_ORIGIN, PREVIEW_ORIGIN]);
});
