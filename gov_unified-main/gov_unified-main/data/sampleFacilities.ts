/**
 * SAMPLE map data (placeholder until the real facility directory is connected).
 * Positions are generated around the citizen's own location so the map is
 * never empty. Every marker is labelled "Sample data" in its popup.
 */
export type FacilityType = 'Hospital' | 'Police' | 'Fuel' | 'Water';

export interface SampleFacility {
  id: string;
  type: FacilityType;
  name: string;
  lat: number;
  lng: number;
  detail: string;
}

const TEMPLATES: Array<{ type: FacilityType; name: string; detail: string; dLat: number; dLng: number }> = [
  { type: 'Hospital', name: 'Government General Hospital', detail: '24x7 emergency - Ambulance 108', dLat: 0.006, dLng: 0.004 },
  { type: 'Hospital', name: 'Primary Health Centre', detail: 'OPD 8 AM - 5 PM', dLat: -0.009, dLng: 0.011 },
  { type: 'Hospital', name: 'Community Health Centre', detail: 'Maternity and child care', dLat: 0.013, dLng: -0.008 },
  { type: 'Police', name: 'Police Station', detail: 'Emergency 100 - Women helpline 1091', dLat: -0.004, dLng: -0.007 },
  { type: 'Police', name: 'Traffic Police Booth', detail: 'Traffic complaints', dLat: 0.01, dLng: 0.013 },
  { type: 'Fuel', name: 'Fuel Station', detail: 'Petrol and diesel - open 24 hours', dLat: -0.012, dLng: -0.003 },
  { type: 'Fuel', name: 'CNG Station', detail: 'CNG and petrol', dLat: 0.004, dLng: -0.013 },
  { type: 'Water', name: 'Drinking Water Plant', detail: 'Metro Water supply point', dLat: -0.007, dLng: 0.006 },
  { type: 'Water', name: 'Water Tank Station', detail: 'Lorry water pick-up point', dLat: 0.009, dLng: -0.004 },
];

export function sampleFacilitiesAround(lat: number, lng: number): SampleFacility[] {
  return TEMPLATES.map((t, i) => ({
    id: `sample-${i}`,
    type: t.type,
    name: t.name,
    lat: lat + t.dLat,
    lng: lng + t.dLng,
    detail: t.detail,
  }));
}

export const FACILITY_STYLE: Record<FacilityType, { color: string; letter: string; label: string }> = {
  Hospital: { color: '#B01E2F', letter: 'H', label: 'Hospitals' },
  Police: { color: '#3E3631', letter: 'P', label: 'Police' },
  Fuel: { color: '#D69A00', letter: 'F', label: 'Fuel' },
  Water: { color: '#A87400', letter: 'W', label: 'Water' },
};
