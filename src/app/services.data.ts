export interface ServiceOption {
  code: string;      // e.g. SER-16
  label: string;      // e.g. Traditional Photo
  defaultUnitPrice: number;
}

// Edit this list to match your actual service catalog.
// Add/remove/rename entries here — the form dropdown is built from this.
export const SERVICE_CATALOG: ServiceOption[] = [
  { code: 'SER-16', label: 'Traditional Photo', defaultUnitPrice: 0 },
  { code: 'SER-05', label: 'Cinematic Video', defaultUnitPrice: 0 },
  { code: 'SER-08', label: 'Family Portraits', defaultUnitPrice: 0 },
  { code: 'SER-04', label: 'Candid Photo', defaultUnitPrice: 0 },
  { code: 'SER-07', label: 'Drone Coverage', defaultUnitPrice: 0 },
  { code: 'SER-14', label: 'Same Day Edit', defaultUnitPrice: 0 },
  { code: 'SER-18', label: 'Photo Sharing AI Subscription', defaultUnitPrice: 0 },
  { code: 'SER-03', label: 'Album (12x36)', defaultUnitPrice: 0 },
  { code: 'SER-19', label: 'Satyanarayan Pooja Coverage', defaultUnitPrice: 0 },
  { code: 'SER-20', label: 'Total Price', defaultUnitPrice: 0 },
];
