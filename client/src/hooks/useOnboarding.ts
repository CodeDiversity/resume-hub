/**
 * Onboarding state management hook
 *
 * Manages user onboarding state in localStorage, scoped by user ID
 * to prevent multi-user issues on shared devices.
 */

const ONBOARDING_KEY_PREFIX = 'onboarding_completed_';

/**
 * Get the localStorage key for a user's onboarding state
 */
function getOnboardingKey(userId: string): string {
  return `${ONBOARDING_KEY_PREFIX}${userId}`;
}

/**
 * Check if onboarding is completed for a user
 * @param userId - The user's ID
 * @returns true if onboarding is complete, false otherwise
 */
export function getOnboardingCompleted(userId: string): boolean {
  const key = getOnboardingKey(userId);
  const value = localStorage.getItem(key);
  return value === 'true';
}

/**
 * Mark onboarding as completed for a user
 * @param userId - The user's ID
 */
export function setOnboardingCompleted(userId: string): void {
  const key = getOnboardingKey(userId);
  localStorage.setItem(key, 'true');
}

/**
 * Clear onboarding state for a user (allows re-onboarding)
 * @param userId - The user's ID
 */
export function clearOnboardingState(userId: string): void {
  const key = getOnboardingKey(userId);
  localStorage.removeItem(key);
}
