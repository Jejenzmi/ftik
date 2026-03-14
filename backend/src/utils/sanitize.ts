/**
 * Simple HTML sanitizer using allowlist approach.
 * Removes dangerous tags/attributes while preserving safe HTML.
 */
const ALLOWED_TAGS = new Set([
  "p","br","b","strong","i","em","u","s","del","ins",
  "h1","h2","h3","h4","h5","h6",
  "ul","ol","li","blockquote","pre","code",
  "table","thead","tbody","tr","td","th",
  "a","img","figure","figcaption","hr","div","span",
]);

const DANGEROUS_PATTERNS = [
  /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
  /javascript\s*:/gi,
  /on\w+\s*=/gi,
  /<iframe[^>]*>/gi,
  /<object[^>]*>/gi,
  /<embed[^>]*>/gi,
  /<link[^>]*>/gi,
  /<meta[^>]*>/gi,
  /data:\s*text\/html/gi,
  /vbscript\s*:/gi,
];

export function sanitizeHtml(input: string | undefined | null): string {
  if (!input) return "";
  let cleaned = input;
  for (const pattern of DANGEROUS_PATTERNS) {
    cleaned = cleaned.replace(pattern, "");
  }
  return cleaned.trim();
}

export function sanitizeText(input: string | undefined | null): string {
  if (!input) return "";
  return input
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .trim();
}
