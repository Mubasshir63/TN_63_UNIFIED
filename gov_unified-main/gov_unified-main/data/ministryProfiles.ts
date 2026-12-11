/**
 * Extra profile details for each ministry shown on the Home feed.
 * The budget numbers below are SAMPLE figures for the demo. Replace them with the official
 * Budget numbers (or load them from the backend) before the public launch.
 */
export interface MinistryProfileExtra {
  tnId?: string;            // matches TN_MINISTRIES for description, contact and schemes
  tagline: string;
  taglineTA: string;
  about: string;
  budget: {
    year: string;
    allocatedCr: number;    // ₹ crore
    spentCr: number;
    items: Array<{ label: string; amountCr: number }>;
  };
  focus: string[];
  email?: string;
  phone?: string;
  website?: string;
}

export const MINISTRY_PROFILE_EXTRA: Record<string, MinistryProfileExtra> = {
  'agri-farmers': {
    tnId: 'agriculture',
    tagline: 'Every farmer, every field, on time.',
    taglineTA: 'ஒவ்வொரு உழவருக்கும் உதவி',
    about: 'Supports farmers with registration, subsidies, crop insurance, solar pumps and market prices.',
    budget: { year: '2026-27', allocatedCr: 42000, spentCr: 18900, items: [
      { label: 'Crop insurance & relief', amountCr: 9800 }, { label: 'Solar & irrigation pumps', amountCr: 7200 },
      { label: 'Seed, fertiliser & inputs', amountCr: 11500 }, { label: 'Market & storage', amountCr: 5400 }, { label: 'Training & extension', amountCr: 8100 } ] },
    focus: ['GRAINS farmer registration', 'Solar pump subsidy', 'Crop insurance', 'Market prices'],
  },
  health: {
    tnId: 'health',
    tagline: 'Care close to home.',
    taglineTA: 'வீடு தேடி மருத்துவம்',
    about: 'Runs government hospitals, health insurance and door-step care across Tamil Nadu.',
    budget: { year: '2026-27', allocatedCr: 24000, spentCr: 11200, items: [
      { label: 'Hospitals & equipment', amountCr: 9300 }, { label: 'Health insurance (CMCHIS)', amountCr: 5200 },
      { label: 'Free medicines', amountCr: 3900 }, { label: 'Doorstep care programme', amountCr: 2800 }, { label: 'Medical education', amountCr: 2800 } ] },
    focus: ['Health insurance card', 'Doorstep medical visits', 'Vaccination drives', 'Blood banks'],
  },
  'school-edu': {
    tnId: 'school-edu',
    tagline: 'A seat and a meal for every child.',
    taglineTA: 'ஒவ்வொரு குழந்தைக்கும் கல்வி',
    about: 'Runs government schools, the breakfast scheme, free admissions and teacher recruitment.',
    budget: { year: '2026-27', allocatedCr: 46000, spentCr: 21500, items: [
      { label: 'Teacher salaries', amountCr: 27000 }, { label: 'School buildings', amountCr: 7200 },
      { label: 'Breakfast & noon meals', amountCr: 5400 }, { label: 'Free books & uniforms', amountCr: 3600 }, { label: 'Digital classrooms', amountCr: 2800 } ] },
    focus: ['CM Breakfast Scheme', 'Free 25% admissions', 'Illam Thedi Kalvi', 'Smart classrooms'],
  },
  transport: {
    tnId: 'transport',
    tagline: 'Safe, affordable journeys.',
    taglineTA: 'பாதுகாப்பான பயணம்',
    about: 'Manages state buses, licences, road safety and the free bus travel for women.',
    budget: { year: '2026-27', allocatedCr: 9800, spentCr: 4300, items: [
      { label: 'Bus fleet & depots', amountCr: 3900 }, { label: 'Free travel for women', amountCr: 2800 },
      { label: 'Road safety', amountCr: 1500 }, { label: 'Licence & vehicle services', amountCr: 700 }, { label: 'Bus stand upgrades', amountCr: 900 } ] },
    focus: ['Bus routes & timings', 'Licence services', 'Road safety', 'Free bus travel'],
  },
  'energy-tneb': {
    tnId: 'energy',
    tagline: 'Power for every home.',
    taglineTA: 'ஒவ்வொரு வீட்டிற்கும் மின்சாரம்',
    about: 'Generates and supplies electricity, handles new connections, bills and outage repair.',
    budget: { year: '2026-27', allocatedCr: 19500, spentCr: 9100, items: [
      { label: 'Power purchase', amountCr: 8200 }, { label: 'Lines & transformers', amountCr: 4800 },
      { label: 'Domestic subsidy', amountCr: 3900 }, { label: 'Solar & renewables', amountCr: 1800 }, { label: 'Customer services', amountCr: 800 } ] },
    focus: ['New connection', 'Bill payment', 'Outage repair', 'Rooftop solar'],
  },
  'social-welfare': {
    tnId: 'social-welfare',
    tagline: 'Standing with women, children and elders.',
    taglineTA: 'மகளிர் மற்றும் முதியோர் நலன்',
    about: 'Runs the women\'s monthly assistance, hostels, child care and senior citizen schemes.',
    budget: { year: '2026-27', allocatedCr: 13500, spentCr: 6300, items: [
      { label: 'Monthly women\'s assistance', amountCr: 7800 }, { label: 'Girl student aid', amountCr: 2300 },
      { label: 'Working women hostels', amountCr: 900 }, { label: 'Child care centres', amountCr: 1500 }, { label: 'Senior citizen pensions', amountCr: 1000 } ] },
    focus: ['Women\'s monthly assistance', 'Pudhumai Penn', 'Working women hostels', 'Elder care'],
  },
  'revenue-disaster': {
    tnId: 'revenue',
    tagline: 'Land records and disaster help, online.',
    taglineTA: 'நில ஆவணங்களும் பேரிடர் உதவியும்',
    about: 'Maintains land records, issues certificates and leads relief during floods and storms.',
    budget: { year: '2026-27', allocatedCr: 7600, spentCr: 3200, items: [
      { label: 'Disaster relief fund', amountCr: 3200 }, { label: 'Land records digitisation', amountCr: 1400 },
      { label: 'Certificate services', amountCr: 900 }, { label: 'Taluk office upgrades', amountCr: 1300 }, { label: 'Survey & settlement', amountCr: 800 } ] },
    focus: ['Patta & Chitta', 'Community certificate', 'Income certificate', 'Flood relief'],
  },
  'vigilance-anti-corruption': {
    tagline: 'Report a bribe. We act.',
    taglineTA: 'லஞ்சம் குறித்து புகார் அளியுங்கள்',
    about: 'Investigates bribery and corruption. Citizens can report a demand for a bribe with proof.',
    budget: { year: '2026-27', allocatedCr: 420, spentCr: 190, items: [
      { label: 'Investigations', amountCr: 210 }, { label: 'Technology & evidence', amountCr: 80 },
      { label: 'Trap operations', amountCr: 60 }, { label: 'Awareness', amountCr: 40 }, { label: 'Training', amountCr: 30 } ] },
    focus: ['Bribery complaints', 'Trap operations', 'Citizen awareness'],
    phone: '1064',
  },
};
