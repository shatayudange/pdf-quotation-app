import { FormBuilder, FormGroup } from '@angular/forms';

// The fixed text blocks of the PDF that can be included or left out.
export interface QuotationSections {
  paymentTerm: boolean;     // "Payment Term: 80% Advance..." (3 lines)
  extraExpenses: boolean;   // "Extra Expenses: Traveling & Accommodation..."
  noGrihaPravesh: boolean;  // "WE DO NOT COVER GRIHA PRAVESH CEREMONY..."
  teamSize: boolean;        // the "Team Size 7: ..." line
  rawData: boolean;         // "All the Raw Data will be Provided."
}

// Everything is included unless the user switches it off.
export const DEFAULT_SECTIONS: QuotationSections = {
  paymentTerm: true,
  extraExpenses: true,
  noGrihaPravesh: true,
  teamSize: true,
  rawData: true
};

// Labels shown in the "Include in PDF" checklist (same list in both modes).
export const SECTION_OPTIONS: { key: keyof QuotationSections; label: string; hint: string }[] = [
  { key: 'paymentTerm', label: 'Payment Term', hint: '80% advance, dates and cancellation terms' },
  { key: 'extraExpenses', label: 'Extra Expenses', hint: 'Traveling & accommodation borne by customer' },
  { key: 'noGrihaPravesh', label: 'Griha Pravesh notice', hint: '"We do not cover Griha Pravesh ceremony"' },
  { key: 'teamSize', label: 'Team Size line', hint: 'Uses the Team Size text field above' },
  { key: 'rawData', label: 'Raw Data line', hint: '"All the Raw Data will be Provided."' }
];

export function createSectionsGroup(fb: FormBuilder): FormGroup {
  return fb.group({ ...DEFAULT_SECTIONS });
}
