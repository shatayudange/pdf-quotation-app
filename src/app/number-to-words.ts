// Converts a number into words using the Indian numbering system
// (Thousand, Lac, Crore) — matching the "One Lac Eighty One Thousand Only"
// style used in the quotation template.

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen'
];

const TENS = [
  '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
];

function twoDigits(n: number): string {
  if (n < 20) return ONES[n];
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return `${TENS[tens]}${ones ? ' ' + ONES[ones] : ''}`;
}

function threeDigits(n: number): string {
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  const parts: string[] = [];
  if (hundred) parts.push(`${ONES[hundred]} Hundred`);
  if (rest) parts.push(twoDigits(rest));
  return parts.join(' ');
}

export function numberToIndianWords(amount: number): string {
  const value = Math.round(Math.abs(amount));
  if (value === 0) return 'Zero';

  const crore = Math.floor(value / 10000000);
  const lac = Math.floor((value % 10000000) / 100000);
  const thousand = Math.floor((value % 100000) / 1000);
  const hundredsAndBelow = value % 1000;

  const segments: string[] = [];
  if (crore) segments.push(`${threeDigits(crore)} Crore`);
  if (lac) segments.push(`${threeDigits(lac)} Lac`);
  if (thousand) segments.push(`${threeDigits(thousand)} Thousand`);
  if (hundredsAndBelow) segments.push(threeDigits(hundredsAndBelow));

  return segments.join(' ');
}
