# Phase Research: Global Bullet Ownership Contract (Phase 79)

## Standard Stack
- **Database:** Prisma (PostgreSQL)
- **Backend:** NestJS (v10)
- **Frontend:** React (TypeScript) + Redux Toolkit (builderSlice)
- **Validation:** Zod (shared schema) + NestJS `ValidationPipe` (class-validator)

## Architecture Patterns

### State Promotion (Draft-to-Canonical)
Transitioning AI rewrites from the "draft" state (builder overrides) to "canonical" persistence (shared bullet update) follows a promotion pattern:
1.  **Draft State (Ephemeral/Local):** Managed in `builderSlice.bulletOverrides`. Not persisted to the database initially to allow "what-if" experimentation (Requirement AI-05).
2.  **Canonical State (Global/Persisted):** Mutation of the `Bullet.text` record. This update is "global" by design (Requirement AI-09), affecting all resumes referencing the bullet ID.
3.  **Promotion Trigger:** The "Accept" action in `AiRewriteDialog` should transition from generation to canonical update. However, to support **AI-10 (Distinguish Draft from Save)**, we must distinguish between an *accepted draft* (specific to a resume) and a *persisted update* (pushed to the library).

### Multi-Level Ownership Enforcement
Ownership must be verified at every layer to fulfill **AI-11 (Ownership Contract)**:
- **Database Level:** `Bullet` model must maintain its `userId` relation.
- **Repository Level:** Use Prisma filters `where: { id: bulletId, userId: currentUserId }` for all updates to prevent cross-user mutations.
- **Controller Level:** Enforce `JwtAuthGuard` and ensure `req.user.id` is passed to the service.

## Don't Hand-Roll
- **Transaction Logic:** Use `prisma.$transaction` if updating multiple related records (e.g., history tables), but for single bullet updates, Prisma's atomic `update` is sufficient.
- **Validation:** Use `class-validator` in `UpdateBulletDto` for text length and format.
- **Ownership Logic:** Do not use custom interceptors for ownership unless they scale; direct `where` clauses in services are more explicit and easier to debug for this phase.

## Common Pitfalls

### Shared Resource Mutation (Side Effects)
- **Pitfall:** Updating `Bullet.text` changes it for all resumes.
- **Requirement AI-09:** Explicitly mandates this behavior.
- **Mitigation:** The UI must clearly communicate that "Accept & Save" will update the bullet in the user's global library.
- **Future-Proofing:** Prepare for `v2 (AI-15)` by ensuring the system *can* distinguish between a local override and a global update.

### Data Loss (Revertability)
- **Pitfall:** Overwriting `Bullet.text` loses the original human-written content.
- **Requirement AI-13 (v2):** Requires reverting to prior text.
- **Prescription:** Add `originalText` (nullable) to the `Bullet` model during this phase to store the pre-AI version of the bullet text.

### Cache Inconsistency
- **Pitfall:** Updating a bullet in the library doesn't update the active resume builder state.
- **Mitigation:** Use RTK Query's tag invalidation (`bulletsApi`) to force a re-fetch of work history/bullets after a promotion.

## Code Examples

### 1. Database Contract (schema.prisma)
```prisma
model Bullet {
  id           String   @id @default(cuid())
  text         String
  originalText String?  // Added for Phase 79: Stores pre-AI text for revertability
  isAiOptimized Boolean @default(false) // Added for Phase 79: Track AI involvement
  userId       String
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  // ...
}
```

### 2. Promotion API (bullets.service.ts)
```typescript
async acceptRewrite(id: string, userId: string, newText: string) {
  const bullet = await this.prisma.bullet.findFirst({
    where: { id, userId }
  });

  if (!bullet) throw new NotFoundException('Bullet not found or access denied');

  return this.prisma.bullet.update({
    where: { id },
    data: {
      originalText: bullet.originalText || bullet.text, // Persist first human text
      text: newText,
      isAiOptimized: true,
    },
  });
}
```

### 3. Frontend Integration (builderSlice.ts)
The `bulletOverrides` should persist the "Draft" state, while the "Save" action calls the promotion API.
```typescript
// When promoting a draft to canonical:
const handlePromote = async (bulletId, newText) => {
  await updateBullet({ id: bulletId, text: newText }).unwrap();
  dispatch(removeBulletOverride(bulletId)); // Clear draft after global save
};
```

## Summary Checklist for Implementation
- [ ] Add `originalText` and `isAiOptimized` to `Bullet` model.
- [ ] Implement `PATCH /bullets/:id/accept-rewrite` or enhance existing `PATCH /bullets/:id`.
- [ ] Ensure `UpdateBulletDto` allows for the new fields.
- [ ] Update builder UI to show "Draft" vs "Canonical" status.
- [ ] Implement "Save to Library" action that promotes draft text to canonical text.
