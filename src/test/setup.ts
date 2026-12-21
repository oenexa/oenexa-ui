import '@testing-library/jest-dom/vitest';

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});

if (typeof global.ResizeObserver === 'undefined') {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as any;
}

if (typeof HTMLCanvasElement !== 'undefined') {
  const gradientMock = {
    addColorStop: () => {},
  };

  HTMLCanvasElement.prototype.getContext = function () {
    const baseCtx: any = {
      canvas: this,
      createLinearGradient: () => gradientMock,
      createRadialGradient: () => gradientMock,
      getImageData: () => ({ data: new Uint8ClampedArray(4) }),
      createImageData: () => [],
      measureText: () => ({ width: 0 }),
    };

    return new Proxy(baseCtx, {
      get(target, prop) {
        if (prop in target) return target[prop];
        return () => {};
      },
      set(target, prop, value) {
        target[prop] = value;
        return true;
      },
    });
  };
}
