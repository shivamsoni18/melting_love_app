/**
 * Normalizes Indian mobile number to format: 91XXXXXXXXXX
 * @param {string} input - Mobile number input
 * @returns {string} - Normalized mobile number (91XXXXXXXXXX)
 * @throws {Error} - If mobile number is invalid
 */
export function normalizeIndiaMobile(input: string): string {
  // Keep digits only
  const digits = input.replace(/\D/g, '');
  
  // If length is 10, prefix '91'
  if (digits.length === 10) {
    return '91' + digits;
  }
  
  // If already starts with '91' and total length is 12, keep as is
  if (digits.startsWith('91') && digits.length === 12) {
    return digits;
  }
  
  // Otherwise, throw error
  throw new Error('Invalid Indian mobile');
}

