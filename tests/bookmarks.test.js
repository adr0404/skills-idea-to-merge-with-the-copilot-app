import test from 'node:test';
import assert from 'node:assert/strict';
import { formatBookmark, loadBookmarks, normalizeUrl } from '../src/lib/bookmarks.js';

test('normalizes URLs with or without the https scheme identically', () => {
  assert.equal(normalizeUrl('https://www.example.com'), 'https://www.example.com/');
  assert.equal(normalizeUrl('www.example.com'), 'https://www.example.com/');
  assert.equal(normalizeUrl('  www.example.com  '), 'https://www.example.com/');
});

test('recovers gracefully from empty, corrupted, legacy, and non-array storage', () => {
  for (const value of [
    null,
    '',
    '{not json',
    JSON.stringify(['https://www.example.com']),
    JSON.stringify({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
  ]) {
    assert.doesNotThrow(() => assert.deepEqual(loadBookmarks(value), []));
  }
});

test('drops malformed entries while loading valid bookmarks', () => {
  const loaded = loadBookmarks(JSON.stringify([
    { url: 'www.example.com', slug: 'mona-7fk2' },
    { url: 'javascript:alert(1)', slug: 'mona-abcd' },
    { url: 'https://example.com', slug: 'legacy-slug' },
    null,
  ]));

  assert.deepEqual(loaded, [{ url: 'https://www.example.com/', slug: 'mona-7fk2' }]);
});

test('formats a bookmark with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com/', slug: 'mona-7fk2' }),
    'https://www.example.com/ :: mona-7fk2',
  );
});
