/**
 * Converts an array of objects to an RFC 4180 compliant CSV string.
 * Automatically escapes quotes, commas, and newlines.
 */
export function convertToCsv(data: Record<string, any>[]): string {
  if (!data || data.length === 0) {
    return '';
  }

  // Collect all unique keys from all rows to ensure consistent columns
  const headerSet = new Set<string>();
  for (const item of data) {
    for (const key of Object.keys(item)) {
      headerSet.add(key);
    }
  }
  const headers = Array.from(headerSet);

  const escapeField = (value: unknown): string => {
    if (value === null || value === undefined) {
      return '""';
    }

    let stringValue: string;
    if (value instanceof Date) {
      stringValue = value.toISOString();
    } else if (typeof value === 'object') {
      stringValue = JSON.stringify(value);
    } else {
      stringValue = String(value);
    }

    // Escape double quotes by doubling them up (" -> "")
    const escaped = stringValue.replace(/"/g, '""');
    return `"${escaped}"`;
  };

  const headerLine = headers.map((h) => escapeField(h)).join(',');
  const rowLines = data.map((row) =>
    headers.map((header) => escapeField(row[header])).join(','),
  );

  return [headerLine, ...rowLines].join('\n');
}
