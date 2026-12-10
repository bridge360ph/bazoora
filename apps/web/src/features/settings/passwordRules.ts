/**
 * Password rule for changing a password, matching the API: 8-128
 * characters with an uppercase letter, a lowercase letter, a number and a
 * special character.
 */
export const PASSWORD_PATTERN =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,128}$/;

export const PASSWORD_RULE_MESSAGE =
  "Use 8–128 characters with uppercase, lowercase, number, and special character.";
