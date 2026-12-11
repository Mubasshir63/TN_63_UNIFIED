/**
 * Suggestions for the "Village / area" and "Constituency" boxes. Typing is still allowed.
 * Chennai's 16 assembly constituencies are complete. For other districts, load the full ECI list before launch.
 */
export const CHENNAI_CONSTITUENCIES = [
  'Dr. Radhakrishnan Nagar', 'Perambur', 'Kolathur', 'Villivakkam', 'Thiru-Vi-Ka-Nagar', 'Egmore', 'Royapuram', 'Harbour',
  'Chepauk-Thiruvallikeni', 'Thousand Lights', 'Anna Nagar', 'Virugambakkam', 'Saidapet', 'Thiyagarayanagar', 'Mylapore', 'Velachery',
];

export const CHENNAI_AREAS = [
  'Adyar', 'T. Nagar', 'Mylapore', 'Velachery', 'Anna Nagar', 'Guindy', 'Tambaram', 'Perambur', 'Egmore', 'Royapuram',
  'Kodambakkam', 'Saidapet', 'Besant Nagar', 'Triplicane', 'Porur', 'Ambattur', 'Madhavaram', 'Sholinganallur',
];

export const TN_DISTRICTS = [
  'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore', 'Dharmapuri', 'Dindigul', 'Erode', 'Kallakurichi', 'Kancheepuram',
  'Kanyakumari', 'Karur', 'Krishnagiri', 'Madurai', 'Mayiladuthurai', 'Nagapattinam', 'Namakkal', 'Nilgiris', 'Perambalur', 'Pudukkottai',
  'Ramanathapuram', 'Ranipet', 'Salem', 'Sivaganga', 'Tenkasi', 'Thanjavur', 'Theni', 'Thoothukudi', 'Tiruchirappalli', 'Tirunelveli',
  'Tirupathur', 'Tiruppur', 'Tiruvallur', 'Tiruvannamalai', 'Tiruvarur', 'Vellore', 'Viluppuram', 'Virudhunagar',
];

export const DEPARTMENTS = [
  ['public-works', 'Public Works'], ['sanitation', 'Sanitation'], ['electricity', 'Electricity'], ['water', 'Water Supply'],
  ['transport', 'Transport'], ['safety', 'Safety & Traffic'], ['health', 'Health'], ['education', 'Education'],
  ['housing', 'Housing'], ['general', 'General'],
] as const;
