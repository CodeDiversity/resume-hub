-- Remove metadata that only supported the retired resume rewrite feature.
-- The canonical bullet text is intentionally preserved.
ALTER TABLE "Bullet"
DROP COLUMN IF EXISTS "originalText",
DROP COLUMN IF EXISTS "isAiOptimized";
