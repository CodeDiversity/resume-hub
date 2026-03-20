---
phase: quick-44
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/test/setup.ts
  - client/src/features/resumes/components/templates/__tests__/HtmlTemplates.test.tsx
autonomous: true
requirements: []
must_haves:
  truths:
    - All client tests pass (704 passing, 0 failing)
  artifacts:
    - path: client/src/test/setup.ts
      provides: IntersectionObserver mock for jsdom environment
      min_lines: 10
    - path: client/src/features/resumes/components/templates/__tests__/HtmlTemplates.test.tsx
      provides: Corrected test assertion for ModernHtml theme color
      min_lines: 5
---

<objective>
Fix all 15 failing client tests. The failures are:
- 14 tests fail with "IntersectionObserver is not defined" because TemplatePreview.tsx uses IntersectionObserver but test setup lacks the mock
- 1 test fails because HtmlTemplates.test.tsx expects themeColor in ModernHtml header style, but ModernHtml applies themeColor to inner accent elements, not the header directly
</objective>

<context>
@client/src/test/setup.ts
@client/src/features/resumes/components/templates/__tests__/HtmlTemplates.test.tsx
</context>

<tasks>

<task type="auto">
  <name>Task 1: Add IntersectionObserver mock to test setup</name>
  <files>client/src/test/setup.ts</files>
  <action>
    Add IntersectionObserver mock to src/test/setup.ts. The mock should:
    - Be added before other mocks (around line 12-15)
    - Use vi.fn() to create a mock implementation
    - Provide observe(), disconnect(), and observe() methods
    - Make it work with TemplatePreview's lazy loading use case

    Example structure:
    ```typescript
    // Mock IntersectionObserver for TemplatePreview lazy loading
    class MockIntersectionObserver implements IntersectionObserver {
      readonly root: Element | null = null;
      readonly rootMargin: string = '';
      readonly thresholds: ReadonlyArray<number> = [];
      private callback: IntersectionObserverCallback;
      private elements: Set<Element> = new Set();

      constructor(callback: IntersectionObserverCallback) {
        this.callback = callback;
      }

      observe(target: Element): void {
        this.elements.add(target);
      }

      unobserve(target: Element): void {
        this.elements.delete(target);
      }

      disconnect(): void {
        this.elements.clear();
      }

      takeRecords(): IntersectionObserverEntry[] {
        return [];
      }
    }

    Object.defineProperty(window, 'IntersectionObserver', {
      value: MockIntersectionObserver,
      configurable: true,
    });
    ```
  </action>
  <verify>npm test -- --reporter=verbose src/features/resumes/components/build-resume/__tests__/TemplateGallery.test.tsx 2>&1 | grep -E "passed|failed"</verify>
  <done>TemplateGallery tests pass (was 6 failed, now 0 failed)</done>
</task>

<task type="auto">
  <name>Task 2: Fix ModernHtml theme color test assertion</name>
  <files>client/src/features/resumes/components/templates/__tests__/HtmlTemplates.test.tsx</files>
  <action>
    Fix the "applies theme color to header" test for ModernHtml (lines 128-132).

    The current test expects `header.style` to contain `rgb(16, 185, 129)` but ModernHtml doesn't apply themeColor to the header element directly - it only applies it to inner elements (accent underline div at line 117-123, jobTitle at line 111, etc.).

    Change the test to check the accent underline div instead, OR check a different property that actually contains the themeColor.

    The accent underline div has `backgroundColor: themeColor` (line 119). Query for this div and verify it contains the theme color.

    Updated test:
    ```tsx
    it('applies theme color to header accent', () => {
      render(<ModernHtml {...mockProps} themeColor="#10b981" />);
      // ModernHtml applies themeColor to the accent underline div inside header
      const header = document.querySelector('header');
      const accentUnderline = header?.querySelector('div[style*="backgroundColor"]');
      expect(accentUnderline).toBeDefined();
      expect(accentUnderline?.getAttribute('style')).toContain('rgb(16, 185, 129)');
    });
    ```
  </action>
  <verify>npm test -- --reporter=verbose src/features/resumes/components/templates/__tests__/HtmlTemplates.test.tsx 2>&1 | grep -E "passed|failed"</verify>
  <done>HtmlTemplates tests pass (was 1 failed, now 0 failed)</done>
</task>

</tasks>

<verification>
Run full test suite: npm test 2>&1 | tail -20
Expected: 95 test files passed, 0 failed, 719 tests passed
</verification>

<success_criteria>
All 719 tests pass with 0 failures
</success_criteria>

<output>
After completion, create `.planning/quick/44-fix-all-failing-tests-on-the-client/44-SUMMARY.md`
</output>
