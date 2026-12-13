import type { QuotationItem } from '../quotation.service';

export interface ParsedQuickText {
  items: QuotationItem[];
  total: number | null;
  errors: string[];
}

// "Traditional Photography 1"  ->  name "Traditional Photography", quantity 1
const SERVICE_LINE = /^(.*\S)\s+(\d+(?:\.\d+)?)$/;

// "Total 40000", "total: 40,000", "Total ₹40000/-"
const TOTAL_LINE = /^total\s*[:=-]?\s*₹?\s*([\d,]+(?:\.\d+)?)\s*(?:\/-)?$/i;

export function parseQuickText(text: string): ParsedQuickText {
  const items: QuotationItem[] = [];
  const errors: string[] = [];
  let total: number | null = null;

  text.split(/\r?\n/).forEach((rawLine, index) => {
    // Collapse repeated spaces/tabs and trim; skip blank lines.
    const line = rawLine.replace(/\s+/g, ' ').trim();
    if (!line) return;

    const lineNo = index + 1;

    // ---- Total line (case-insensitive) ----
    if (/^total\b/i.test(line)) {
      const match = line.match(TOTAL_LINE);
      if (!match) {
        errors.push(`Line ${lineNo} ("${line}"): the total should look like "Total 40000".`);
        return;
      }
      if (total !== null) {
        errors.push(`Line ${lineNo}: only one Total line is allowed.`);
        return;
      }
      const value = parseFloat(match[1].replace(/,/g, ''));
      if (!isFinite(value) || value < 0) {
        errors.push(`Line ${lineNo} ("${line}"): the total amount is not a valid number.`);
        return;
      }
      total = value;
      return;
    }

    // ---- Service line: last number = quantity, the rest = service name ----
    const match = line.match(SERVICE_LINE);
    if (!match) {
      errors.push(`Line ${lineNo} ("${line}"): expected a service name followed by a quantity, e.g. "Album 1".`);
      return;
    }

    const quantity = parseFloat(match[2]);
    if (quantity <= 0) {
      errors.push(`Line ${lineNo} ("${line}"): the quantity must be greater than 0.`);
      return;
    }

    items.push({
      code: '',
      description: match[1],
      quantity,
      details: '',
      amount: 0
    });
  });

  if (total === null) {
    errors.push('The Total line is missing. Add a last line like "Total 40000".');
  }
  if (items.length === 0) {
    errors.push('Add at least one service line, e.g. "Traditional Photography 1".');
  }

  return { items, total, errors };
}
