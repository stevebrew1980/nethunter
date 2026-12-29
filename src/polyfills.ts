// Lightweight ES compatibility polyfills for older Android WebViews (Android 7–11 / Chrome 69–92).
// Pure no-op on modern browsers.

(function applyAndroidCompatPolyfills() {
  // globalThis (Chrome < 71)
  if (typeof globalThis === 'undefined') {
    if (typeof window !== 'undefined') {
      (window as unknown as { globalThis: typeof window }).globalThis = window;
    } else if (typeof self !== 'undefined') {
      (self as unknown as { globalThis: typeof self }).globalThis = self;
    }
  }

  // Object.hasOwn (Chrome < 93)
  if (typeof Object.hasOwn !== 'function') {
    Object.defineProperty(Object, 'hasOwn', {
      value: function hasOwn(obj: object, prop: PropertyKey): boolean {
        return Object.prototype.hasOwnProperty.call(obj, prop);
      },
      configurable: true,
      writable: true,
    });
  }

  // String.prototype.replaceAll (Chrome < 85)
  if (typeof String.prototype.replaceAll !== 'function') {
    Object.defineProperty(String.prototype, 'replaceAll', {
      value: function replaceAll(
        this: string,
        search: string | RegExp,
        replacement: string | ((substring: string, ...args: unknown[]) => string)
      ): string {
        if (search instanceof RegExp) {
          if (!search.global) {
            throw new TypeError('replaceAll must be called with a global RegExp');
          }
          return this.replace(search, replacement as string);
        }
        return this.split(search).join(
          typeof replacement === 'function' ? replacement(search) : replacement
        );
      },
      configurable: true,
      writable: true,
    });
  }

  // Array.prototype.at (Chrome < 92)
  if (typeof Array.prototype.at !== 'function') {
    Object.defineProperty(Array.prototype, 'at', {
      value: function at<T>(this: T[], index: number): T | undefined {
        const len = this.length;
        const n = Math.trunc(Number(index)) || 0;
        const k = n >= 0 ? n : len + n;
        if (k < 0 || k >= len) return undefined;
        return this[k];
      },
      configurable: true,
      writable: true,
    });
  }
})();
