import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SPLASH_CONFIG,
  getVisibleProducts,
  isUserAdmin,
  isValidHttpsUrl,
  isValidProductId,
  sanitizeSplashConfig,
  validateAndSanitizeProduct,
} from './affiliateTypes';

test('isUserAdmin grants access only to verified administrator emails', () => {
  assert.equal(isUserAdmin({ email: 'brew.stephen@gmail.com', emailVerified: true }), true);
  assert.equal(isUserAdmin({ email: 'brew.stephen@googlemail.com', emailVerified: true }), true);
  assert.equal(isUserAdmin({ email: 'Brew.Stephen@Gmail.com', emailVerified: true }), true);
  assert.equal(isUserAdmin({ email: 'brew.stephen@gmail.com', emailVerified: false }), false);
  assert.equal(isUserAdmin({ email: 'other.user@gmail.com', emailVerified: true }), false);
  assert.equal(isUserAdmin(null), false);
});

test('isValidHttpsUrl strictly allows https URLs and blocks unsafe schemes', () => {
  assert.equal(isValidHttpsUrl('https://example.com/gear?ref=rs123'), true);
  assert.equal(isValidHttpsUrl('http://example.com/gear'), false);
  assert.equal(isValidHttpsUrl('javascript:alert(1)'), false);
  assert.equal(isValidHttpsUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isValidHttpsUrl('not a url'), false);
  assert.equal(isValidHttpsUrl(''), false);
});

test('sanitizeSplashConfig enforces limits and safe fallback values', () => {
  const clean = sanitizeSplashConfig({
    enabled: true,
    headline: 'A'.repeat(120),
    subheadline: 'B'.repeat(250),
    ctaLabel: ' ',
    disclosureText: 'C'.repeat(300),
    themeAccent: 'amber',
  });
  assert.equal(clean.enabled, true);
  assert.equal(clean.headline.length, 80);
  assert.equal(clean.subheadline.length, 200);
  assert.equal(clean.ctaLabel, DEFAULT_SPLASH_CONFIG.ctaLabel);
  assert.equal(clean.disclosureText.length, 240);
  assert.equal(clean.themeAccent, 'amber');
});

test('validateAndSanitizeProduct rejects invalid URLs and normalizes valid affiliate products', () => {
  const bad = validateAndSanitizeProduct({
    title: 'Adapter',
    affiliateUrl: 'javascript:alert(1)',
  });
  assert.equal(bad.valid, false);

  const badImg = validateAndSanitizeProduct({
    title: 'Adapter',
    affiliateUrl: 'https://shop.example.com/wifi-adapter?tag=rootshell',
    imageUrl: 'http://insecure.example.com/img.png',
  });
  assert.equal(badImg.valid, false);

  const traversalImg = validateAndSanitizeProduct({
    title: 'Adapter',
    affiliateUrl: 'https://shop.example.com/wifi-adapter?tag=rootshell',
    imageUrl: '/affiliate-images/../secrets.png',
  });
  assert.equal(traversalImg.valid, false);

  const localOk = validateAndSanitizeProduct({
    title: 'Local Image Kit',
    affiliateUrl: 'https://shop.example.com/kit?tag=rootshell',
    imageUrl: '/affiliate-images/kit-abc123.webp',
  });
  assert.equal(localOk.valid, true);
  assert.equal(localOk.product?.imageUrl, '/affiliate-images/kit-abc123.webp');

  const ok = validateAndSanitizeProduct({
    title: 'Dual-Band Wi-Fi Adapter',
    category: 'Hardware',
    affiliateUrl: 'https://shop.example.com/wifi-adapter?tag=rootshell',
    imageUrl: 'https://cdn.example.com/adapter.jpg',
    priceLabel: '$39.99',
    badge: 'Top Pick',
    sortOrder: 1500,
    active: true,
    featured: true,
  });
  assert.equal(ok.valid, true);
  assert.ok(ok.product && isValidProductId(ok.product.id));
  assert.equal(ok.product?.sortOrder, 999);
});

test('getVisibleProducts hides inactive items and puts featured products first', () => {
  const sorted = getVisibleProducts([
    {
      id: 'p1',
      title: 'Standard Book',
      description: '',
      category: 'Books',
      affiliateUrl: 'https://example.com/book',
      imageUrl: '',
      priceLabel: '$20',
      badge: '',
      sortOrder: 1,
      active: true,
      featured: false,
    },
    {
      id: 'p2',
      title: 'Paused Item',
      description: '',
      category: 'Hardware',
      affiliateUrl: 'https://example.com/paused',
      imageUrl: '',
      priceLabel: '$50',
      badge: '',
      sortOrder: 0,
      active: false,
      featured: true,
    },
    {
      id: 'p3',
      title: 'Featured Kit',
      description: '',
      category: 'Hardware',
      affiliateUrl: 'https://example.com/kit',
      imageUrl: '',
      priceLabel: '$89',
      badge: 'Best Value',
      sortOrder: 5,
      active: true,
      featured: true,
    },
  ]);

  assert.deepEqual(
    sorted.map((p) => p.id),
    ['p3', 'p1']
  );
});
