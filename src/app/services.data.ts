export interface ServiceOption {
  code: string;      // internal id, used only to prefill defaults
  label: string;      // shown in the dropdown and printed as the Service name
  defaultUnitPrice: number;
}

// Edit this list to match your actual service catalog.
// Add/remove/rename entries here — the form dropdown is built from this.
export const SERVICE_CATALOG: ServiceOption[] = [
  { code: 'TRAD-PHOTO', label: 'Traditional Photo', defaultUnitPrice: 0 },
  { code: 'TRAD-VIDEO', label: 'Traditional Video', defaultUnitPrice: 0 },
  { code: 'CANDID-PHOTO', label: 'Candid Photo', defaultUnitPrice: 0 },
  { code: 'CINEMATIC-VIDEO', label: 'Cinematic Video', defaultUnitPrice: 0 },
  { code: 'FULL-FILM', label: 'Full Film', defaultUnitPrice: 0 },
  { code: 'REEL', label: 'Reel', defaultUnitPrice: 0 },
  { code: 'SAME-DAY-EDIT', label: 'Same Day Edit', defaultUnitPrice: 0 },
  { code: 'PHOTO-EDIT', label: 'Photo Edit', defaultUnitPrice: 0 },
  { code: 'TEASER', label: 'Teaser', defaultUnitPrice: 0 },
  { code: 'RAW-DATA', label: 'Raw Data', defaultUnitPrice: 0 },
  { code: 'ALBUM', label: 'Album (12x30)', defaultUnitPrice: 0 },
  { code: 'MAGAZINE', label: 'Magazine', defaultUnitPrice: 0 },
];
