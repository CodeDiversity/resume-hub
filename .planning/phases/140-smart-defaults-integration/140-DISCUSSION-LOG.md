# Phase 140: Smart Defaults Integration - Discussion Log

**Date:** 2026-03-26
**Phase:** 140 - Smart Defaults Integration

---

## Gray Areas Discussed

### Area 1: Smart Defaults Trigger

**Options presented:**
1. Immediate (on job selection change) — Instant feedback, feels snappy
2. Debounced (300ms) — Smooth UX, avoids flash of stale data
3. "Apply" button — Explicit action, clearer to user what triggered it

**Recommended:** Debounced (300ms) — aligns with "smart defaults" promise, minimal friction

**Decision:** ✅ Approved by user

---

### Area 2: Auto-Selected Labeling

**Options presented:**
1. Individual badges on chips — Clear per-item, can get visually noisy
2. Section-level summary — More informative, less cluttered, less explicit on individual items
3. Visual treatment only (color) — Subtle, not discoverable

**Recommended:** Section summary + subtle visual treatment — summary text as the "label", lighter chip background, tooltip on hover

**Decision:** ✅ Approved by user

---

### Area 3: Last-Used vs Keyword-Matched Priority

**Options presented:**
1. Merge (union) — Most helpful, may include too many items
2. Keyword overrides — Clean, job-focused, may lose user's preferred items
3. Separate flows — Clear mental model, complex to explain

**Recommended:** Merge with keyword-first — start with last-used, add keyword-matched, deduplicate

**Decision:** ✅ Approved by user

---

### Area 4: No-Job Default Behavior (DEF-04/DEF-05)

**Options presented:**
1. Auto-include all — Fastest, user may not realize items were added
2. Always show toggles pre-checked — Full user control always visible

**Recommended:** Auto-include all with pre-populated cards — pre-checked matches "included by default" in DEF-04/DEF-05

**Decision:** ✅ Approved by user

---

## Summary

All four gray areas discussed and resolved in a single pass. User approved all recommendations.

**Decisions captured in 140-CONTEXT.md:**
- D-01: Debounced (300ms) trigger
- D-02: Section header summary text
- D-03: Lighter chip background for auto-selected items
- D-04: Tooltip on hover
- D-05: Merge strategy (union)
- D-06: Priority order (last-used → keyword-matched)
- D-07: Deduplication of overlapping items
- D-08: All bullets included when no job selected
- D-09: All projects included when no job selected
- D-10: Section toggles remain functional
- D-11: saveLastUsedSelections on Start Building
- D-12: getLastUsedSelections on Quick Setup mount

**Next step:** Proceed to `/gsd:plan-phase 140` to create implementation plan
