/**
 * Masks an API key for display purposes
 * @param key - The API key to mask
 * @returns A masked version of the key
 */
export const maskKey = (key: string): string => {
  if (key.length <= 8) return '****';
  return key.substring(0, 8) + '*'.repeat(Math.min(20, key.length - 8));
};

