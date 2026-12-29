import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildSafeImageFilename,
  detectImageFormat,
  formatFileSize,
  isSafeStoredFilename,
  isValidImageSource,
  isValidLocalImagePath,
  sanitizeImageBaseName,
} from './affiliateImages';

test('isValidLocalImagePath and isValidImageSource allow safe local paths and https URLs only', () => {
  assert.equal(isValidLocalImagePath('/affiliate-images/alfa-adapter-123.png'), true);
  assert.equal(isValidLocalImagePath('/affiliate-images/book_cover.webp'), true);
  assert.equal(isValidLocalImagePath('/affiliate-images/../../etc/passwd.png'), false);
  assert.equal(isValidLocalImagePath('/affiliate-images/evil.svg'), false);
  assert.equal(isValidLocalImagePath('/affiliate-images/sub/dir.png'), false);
  assert.equal(isValidLocalImagePath('/other-folder/pic.png'), false);

  assert.equal(isValidImageSource(''), true);
  assert.equal(isValidImageSource('https://cdn.example.com/item.jpg'), true);
  assert.equal(isValidImageSource('/affiliate-images/item-abc.jpg'), true);
  assert.equal(isValidImageSource('http://cdn.example.com/item.jpg'), false);
  assert.equal(isValidImageSource('javascript:alert(1)'), false);
  assert.equal(isValidImageSource('data:image/png;base64,abc'), false);
  assert.equal(isValidImageSource('/affiliate-images/../secret.png'), false);
});

test('isSafeStoredFilename blocks traversal and non-image extensions', () => {
  assert.equal(isSafeStoredFilename('adapter-12ab.png'), true);
  assert.equal(isSafeStoredFilename('photo.jpeg'), true);
  assert.equal(isSafeStoredFilename('../adapter.png'), false);
  assert.equal(isSafeStoredFilename('sub/adapter.png'), false);
  assert.equal(isSafeStoredFilename('payload.svg'), false);
  assert.equal(isSafeStoredFilename('.hidden.png'), false);
});

test('sanitizeImageBaseName and buildSafeImageFilename produce safe URL-friendly names', () => {
  assert.equal(sanitizeImageBaseName('My ALFA Wi-Fi Adapter (v2).PNG'), 'my-alfa-wi-fi-adapter-v2');
  assert.equal(sanitizeImageBaseName('...'), 'product-image');

  const name = buildSafeImageFilename('../../Weird Name!.jpg', 'png', 1700000000000);
  assert.equal(isSafeStoredFilename(name), true);
  assert.ok(name.endsWith('.png'));
});

test('detectImageFormat checks genuine raster magic bytes and rejects SVG/HTML', () => {
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
  assert.deepEqual(detectImageFormat(png), { ext: 'png', mime: 'image/png' });

  const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46, 0, 1]);
  assert.deepEqual(detectImageFormat(jpg), { ext: 'jpg', mime: 'image/jpeg' });

  const gif = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 1, 0, 1, 0, 0, 0]);
  assert.deepEqual(detectImageFormat(gif), { ext: 'gif', mime: 'image/gif' });

  const webp = new Uint8Array([
    0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50,
  ]);
  assert.deepEqual(detectImageFormat(webp), { ext: 'webp', mime: 'image/webp' });

  const svgBytes = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
  assert.equal(detectImageFormat(svgBytes), null);
  assert.equal(detectImageFormat(new Uint8Array([1, 2, 3])), null);
});

test('formatFileSize formats bytes, KB, and MB cleanly', () => {
  assert.equal(formatFileSize(0), '0 B');
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.00 MB');
});
