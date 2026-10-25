/**
 * Formats a number to Bangladeshi Taka currency format (e.g. ৳1,250)
 * @param {number|string} amount
 * @returns {string}
 */
export const taka = (amount) =>
  `৳${Number(amount || 0).toLocaleString("en-BD")}`;

/**
 * Formats an ISO date/timestamp to a readable localized string
 * @param {string|Date} value
 * @returns {string}
 */
export const dateTime = (value) => {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString("en-BD", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return "—";
  }
};
