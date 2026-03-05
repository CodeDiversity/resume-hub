/**
 * Recursively removes specific fields from an object or array of objects.
 * Useful for stripping internal metadata (IDs, timestamps) before data export.
 * 
 * @param obj The object or array to strip
 * @param fieldsToStrip List of field names to remove (defaults to internal IDs and timestamps)
 * @returns A deep copy of the object with specified fields removed
 */
export function stripMetadata<T>(
  obj: T,
  fieldsToStrip: string[] = ['id', 'userId', 'createdAt', 'updatedAt', 'password']
): Partial<T> | any {
  // Handle null or undefined
  if (obj === null || obj === undefined) {
    return obj;
  }

  // Handle arrays
  if (Array.isArray(obj)) {
    return obj.map(item => stripMetadata(item, fieldsToStrip));
  }

  // Handle Dates (don't treat as plain objects to recurse into)
  if (obj instanceof Date) {
    return new Date(obj.getTime());
  }

  // Handle objects
  if (typeof obj === 'object') {
    const copy: any = {};
    
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        // Skip fields that should be stripped
        if (fieldsToStrip.includes(key)) {
          continue;
        }

        // Recurse into nested objects/arrays
        copy[key] = stripMetadata((obj as any)[key], fieldsToStrip);
      }
    }
    
    return copy;
  }

  // Return primitives as-is
  return obj;
}
