export function parseExpiryToMillis(expiresIn?: string): number {
  if (!expiresIn) return 7 * 24 * 60 * 60 * 1000;

  const s = expiresIn.toLowerCase();

  if (s.endsWith('d')) return parseInt(s) * 24 * 60 * 60 * 1000;
  if (s.endsWith('h')) return parseInt(s) * 60 * 60 * 1000;
  if (s.endsWith('m')) return parseInt(s) * 60 * 1000;

  const v = parseInt(s, 10);
  return (isNaN(v) ? 7 : v) * 24 * 60 * 60 * 1000;
}

/** helper '7d' o '7' o '168h' -> days*/
export function parseExpiryToDays(expiresIn?: string): number {
  if (!expiresIn) return 7;
  const lower = expiresIn.toLowerCase();
  if (lower.endsWith('d')) return parseInt(lower.replace('d', ''), 10) || 7;
  if (lower.endsWith('h'))
    return Math.ceil((parseInt(lower.replace('h', ''), 10) || 24) / 24);
  if (lower.endsWith('m'))
    return Math.ceil((parseInt(lower.replace('m', ''), 10) || 60) / (24 * 60));
  // if '7' assume days
  const v = parseInt(lower, 10);
  if (!isNaN(v)) return v;
  return 7;
}

export function parseExpiryToSeconds(expiry: string): number {
  const value = parseInt(expiry, 10);

  if (expiry.endsWith('ms')) return value / 1000;
  if (expiry.endsWith('s')) return value;
  if (expiry.endsWith('m')) return value * 60;
  if (expiry.endsWith('h')) return value * 60 * 60;
  if (expiry.endsWith('d')) return value * 60 * 60 * 24;

  throw new Error(`Invalid expiry format: ${expiry}`);
}
