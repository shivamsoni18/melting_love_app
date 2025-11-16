/**
 * Generates a 6-digit random OTP string
 * @returns {string} - 6-digit OTP (e.g., "123456")
 */
export function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Adds minutes to a date and returns a new Date object
 * @param {Date} date - Base date
 * @param {number} m - Number of minutes to add
 * @returns {Date} - New Date object with minutes added
 */
export function addMinutes(date, m) {
  return new Date(date.getTime() + m * 60 * 1000);
}

