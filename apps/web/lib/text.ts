/** Small text helpers shared by the website's components. */

/**
 * Names typed in all capitals or all lower case ("ARIF REZA", "shavan") shown in
 * normal case. Names with mixed case are left exactly as the member wrote them.
 */
export function displayName(name: string) {
  const letters = name.replace(/[^\p{L}]/gu, "");
  if (!letters || (letters !== letters.toUpperCase() && letters !== letters.toLowerCase())) return name;
  return name.toLowerCase().replace(/(^|[\s\-'’(])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}
