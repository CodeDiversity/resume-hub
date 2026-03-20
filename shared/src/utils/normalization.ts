import { parsePhoneNumberFromString } from 'libphonenumber-js';

/**
 * Normalizes a phone number to a national format.
 * Defaults to US if no country code is provided.
 */
export function normalizePhone(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  
  try {
    const phoneNumber = parsePhoneNumberFromString(trimmed, 'US');
    if (phoneNumber) {
      return phoneNumber.formatNational();
    }
  } catch {
    // Fallback to original
  }
  return trimmed;
}

/**
 * Canonicalizes a URL by removing trailing slashes from the path if it's just '/'.
 * Preserves trailing slashes for non-root paths and handles hash fragments correctly.
 */
function canonicalizeUrl(url: URL): string {
  const hasHash = url.hash && url.hash.length > 0;
  const isRootPath = url.pathname === '/';

  // Remove trailing slashes only from root path, preserve for other paths
  // Keep "/" before hash even for root path
  let trimmedPath: string;
  if (isRootPath && hasHash) {
    // Keep the root slash before hash fragment
    trimmedPath = '/';
  } else if (isRootPath) {
    trimmedPath = '';
  } else {
    trimmedPath = url.pathname.replace(/\/+$/, '');
  }

  // URL.hash includes the # prefix, use it directly
  return `${url.protocol}//${url.host}${trimmedPath}${url.search}${url.hash}`;
}

/**
 * Normalizes a LinkedIn URL or handle to a canonical LinkedIn URL.
 */
export function normalizeLinkedIn(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';

  // Handle case where only a username is provided (no dots or slashes)
  if (!trimmed.includes('/') && !trimmed.includes('.')) {
    return `https://www.linkedin.com/in/${trimmed}`;
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    
    // Ensure it's a linkedin domain
    if (!parsed.hostname.toLowerCase().includes('linkedin.com')) {
      return trimmed;
    }

    // Standardize hostname to www.linkedin.com
    if (parsed.hostname.toLowerCase() === 'linkedin.com') {
      parsed.hostname = 'www.linkedin.com';
    }

    // Force https
    parsed.protocol = 'https:';

    return canonicalizeUrl(parsed);
  } catch {
    return trimmed;
  }
}

/**
 * Normalizes a website URL by ensuring it has a protocol and forcing https.
 */
export function normalizeWebsite(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);

    // Force https
    parsed.protocol = 'https:';

    return canonicalizeUrl(parsed);
  } catch {
    return trimmed;
  }
}

/**
 * Normalizes an email address by trimming whitespace and converting to lowercase.
 * Email addresses are case-insensitive per RFC 5321.
 */
export function normalizeEmail(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';

  // Convert to lowercase (email local part and domain are case-insensitive)
  return trimmed.toLowerCase();
}
