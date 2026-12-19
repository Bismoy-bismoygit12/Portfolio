import assert from 'node:assert/strict';
import test from 'node:test';
import { parseUploadRequest } from '../api/_lib/media.ts';

test('accepts files in the allowed upload folders', () => {
  assert.deepEqual(parseUploadRequest('profile', 'rsz_41000036960-1797670635090.png'), {
    folder: 'profile',
    filename: 'rsz_41000036960-1797670635090.png',
    contentType: 'image/png',
  });
  assert.equal(parseUploadRequest('projects', 'shot-1.JPG')?.contentType, 'image/jpeg');
  assert.equal(parseUploadRequest('other', 'a.webp')?.contentType, 'image/webp');
  assert.equal(parseUploadRequest('profile', 'a.jpeg')?.contentType, 'image/jpeg');
});

test('rejects unknown folders, traversal, and non-image files', () => {
  assert.equal(parseUploadRequest('secret', 'a.png'), null);
  assert.equal(parseUploadRequest('profile', '../../package.json'), null);
  assert.equal(parseUploadRequest('profile', '..%2Fa.png'), null);
  assert.equal(parseUploadRequest('profile', 'a/b.png'), null);
  assert.equal(parseUploadRequest('profile', '.png'), null);
  assert.equal(parseUploadRequest('profile', 'a.svg'), null);
  assert.equal(parseUploadRequest('profile', 'a.png.html'), null);
  assert.equal(parseUploadRequest(undefined, 'a.png'), null);
  assert.equal(parseUploadRequest('profile', ['a.png']), null);
  assert.equal(parseUploadRequest('profile', 'x'.repeat(200) + '.png'), null);
});
