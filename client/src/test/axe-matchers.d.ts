import type { AxeResults } from 'axe-core';

declare module 'vitest' {
  interface Assertion<T = AxeResults> {
    toHaveNoViolations(): void;
  }
}

export { };
