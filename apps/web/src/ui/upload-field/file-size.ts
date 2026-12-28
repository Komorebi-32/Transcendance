const KB = 1024;
const MB = 1024 * KB;

/** A file size in the member's language: 2097152 → "2 MB" in English, "2 Mo" in French. */
export function formatFileSize(bytes: number, language?: string): string {
  const [value, unit] = bytes < MB ? [bytes / KB, 'kilobyte'] : [bytes / MB, 'megabyte'];
  return new Intl.NumberFormat(language, {
    style: 'unit',
    unit,
    maximumFractionDigits: 1,
  }).format(value);
}
