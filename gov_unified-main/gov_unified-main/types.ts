
// FIX: Removed the self-import of 'Page' that was causing a declaration conflict.
export enum Page {
  Home = 'Home',
  Services = 'Services',
  Map = 'Map',
  Report = 'Report',
  Profile = 'Profile',
  TNGov = 'TNGov',
  TNDashboard = 'TNGov',
  Agriculture = 'Agriculture',
  TNAgriculture = 'Agriculture',
  TNAIAssistant = 'TNAIAssistant',
}

export type GovtView = 
  | 'control-room' | 'issues' | 'map' | 'cctv-grid' | 'sos' | 'profile' | 'analytics' | 'team' | 
  'communications' | 'dataflow' | 'cyber-crime' |
  'health' | 'transport' | 'sanitation' | 'water' | 'electricity' | 'housing' | 
  'safety' | 'education' | 'finance' | 'public-works' | 'administration' | 'tn-departments' | string;


export type Language = 'en' | 'hi' | 'ta' | 'ml';

export interface LocationData {
  country: string;
  state: string;
  district: string;
  coords: {
    lat: number;
    lng: number;
  };
}

export interface CityPulse {
  aqi: number;
  aqiStatus: 'Good' | 'Fair' | 'Poor';
  trafficCongestion: number;
  powerUptime: number;
  waterUptime: number;
  activeEvents: number;
  temperature: number;
}

export interface User {
  id?: number;
  name: string;
  email: string;
  phone: string;
  aadhaar: string;
  password?: string;
  profilePicture: string;
  location: LocationData;
  role: 'citizen' | 'official';
  /** Which government account this is. A minister can only track; MLA and officers can update. */
  govRole?: 'ADMIN' | 'OWNER' | 'MINISTER' | 'MLA' | 'OFFICER' | null;
  designation?: string | null;
  department?: string | null;
  govLevel?: string | null;
  village?: string | null;
  taluk?: string | null;
  constituency?: string | null;
  ministryId?: string;
  ministryName?: string;
  notificationPreferences?: {
    email: boolean;
    push: boolean;
  };
  sosSecretPhrase?: string;
  isSecretWordSosEnabled?: boolean;
}

export enum ReportStatus {
    Emergency = 'Emergency', // This can be deprecated in favor of priority, but keep for citizen view
    Resolved = 'Resolved',
    UnderReview = 'Under Review'
}

export interface DetailedReport {
  id: number;
  title: string;
  status: ReportStatus;
  date: string;
  category: string;
  description: string;
  location: string;
  coords: { lat: number; lng: number; };
  photo?: string;
  video?: string;
  updates: Array<{
    timestamp: string;
    message: string;
    by: string;
  }>;
  priority?: 'Low' | 'Medium' | 'High' | 'Critical';
  assigned_to?: {
    role: string;
    id: string;
    name: string;
  };
  sla_deadline?: string;
}

export interface MapPoint {
  id: string;
  type: 'issue' | 'facility' | 'resolved';
  coords: { lat: number; lng: number };
  details: DetailedReport;
}


export interface Announcement {
    id: number;
    title: string;
    content: string;
    source: string;
    timestamp: string;
    status: ReportStatus;
}

export interface DonationRequest {
  id: number;
  title: string;
  patientName: string;
  story: string;
  image: string;
  goal: number;
  raised: number;
  hospital: string;
}

export interface ResolvedIssue {
    id: number;
    title: string;
    category: string;
    resolvedDate: string;
    location: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  link?: Page;
}

export interface GovtScheme {
  title: string;
  description: string;
  eligibility: string;
  benefits: string[];
}

export interface SOSAlert {
    id: number;
    user: {
        name: string;
        phone: string;
        profilePicture: string;
    };
    timestamp: string;
    location: {
        address: string;
        coords: { lat: number; lng: number };
    };
    status: 'Active' | 'Acknowledged' | 'Resolved';
    recordedVideo?: string; // Stores the base64 data URL of the recorded video
}

export type SOSState = 'idle' | 'holding' | 'countdown' | 'activated';

export interface TeamMember {
  id: string;
  name: string;
  role: 'Officer' | 'Department Head';
  avatar: string;
}

export interface EmergencyContact {
  id: number;
  name: string;
  phone: string;
}

export interface Department {
  id: GovtView;
  name: string;
  status: 'Normal' | 'Warning' | 'Critical';
  open_issues: number;
  avg_response_time: string; // e.g., "2.5h"
}

export type DataflowStatus = 'Received' | 'Validating' | 'Forwarded' | 'Failed';

export interface DataflowItem {
  id: string;
  service: string;
  timestamp: string;
  user: {
    name: string;
    profilePicture: string;
  };
  status: DataflowStatus;
  payload: Record<string, any>;
  externalSystem: string;
}


// --- NEW Department Specific Types ---

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  contact: string;
  zone?: string;
  avatar: string;
}

export interface Doctor extends StaffMember {
  specialization: string;
  hospital: string;
}

export interface PoliceOfficer extends StaffMember {
  rank: string;
  station: string;
}

export interface Teacher extends StaffMember {
    subject: string;
    school: string;
}

export interface Hospital {
  id: string;
  name: string;
  location: string;
  beds: number;
  contact: string;
  specialties: string[];
}

export interface School {
    id: string;
    name: string;
    location: string;
    principal: string;
    students: number;
}

// --- Cyber Crime Types ---
export type ThreatLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export type CyberCategory = 
  | 'Harassment / Abuse'
  | 'Threat to Life'
  | 'Blackmail / Sexual Extortion'
  | 'Unwanted Explicit Media'
  | 'Financial Scam / Fraud'
  | 'Cyberstalking'
  | 'Phishing'
  | 'Safe';

export interface CyberReport {
  id: string;
  timestamp: string;
  senderId: string; // The phone number/ID of the perpetrator
  contentSample: string; // The text analyzed (hashed or partial if privacy settings on)
  evidenceImage?: string; // Base64 screenshot
  category: CyberCategory;
  threatLevel: ThreatLevel;
  user: {
    name: string;
    contact: string;
    location: { lat: number; lng: number };
  };
  status: 'Active' | 'Investigating' | 'Resolved' | 'False Positive';
  assignedOfficer?: string;
  aiAnalysis?: string; // Brief reasoning from AI
}

export interface InterceptedMessage {
    sender: string;
    content: string;
    platform: 'SMS' | 'WhatsApp' | 'Instagram' | 'Email';
    timestamp: string;
    detectedCategory: CyberCategory;
    threatLevel: ThreatLevel;
}

export interface UrlScanResult {
    url: string;
    isSafe: boolean;
    riskScore: number; // 0-100
    threatType?: 'Phishing' | 'Malware' | 'Scam' | null;
    hostLocation?: string;
    analysis?: string;
}

export interface BreachResult {
    source: string; // e.g., "LinkedIn Data Leak 2021"
    date: string;
    compromisedData: string[]; // e.g., ["Email", "Password", "Phone"]
}

export interface NetworkNode {
    id: string;
    type: 'Scammer' | 'Victim' | 'Phone' | 'IP' | 'BankAcc';
    label: string;
}

export interface NetworkLink {
    source: string;
    target: string;
    type: 'Contacted' | 'Transferred' | 'Used';
}

// Map Types Update
export interface TrafficSegment {
    path: [number, number][];
    level: 'low' | 'moderate' | 'high';
}

export interface LiveBus {
    id: string;
    route: string;
    coords: { lat: number; lng: number };
    nextStop: string;
    speed: number; // km/h
}

// AI Command
export interface AIDirective {
    id: string;
    timestamp: string;
    priority: 'High' | 'Critical';
    officerId: string; // Assigned officer
    action: string; // "Proceed to Location", "Secure Perimeter"
    targetLocation: { lat: number; lng: number; address: string };
    context: string; // "Report of armed robbery"
    status: 'Pending' | 'Accepted' | 'Completed';
    routePolyline?: [number, number][]; // Simplified route
}

// ============================================================
// TAMIL NADU GOVERNMENT EXPANSION TYPES
// ============================================================

export type TNMinistryCategory =
  | 'Governance'
  | 'Infrastructure'
  | 'Health & Welfare'
  | 'Education'
  | 'Agriculture & Environment'
  | 'Economy & Industry'
  | 'Social Services'
  | 'Law & Order'
  | 'Welfare'
  | 'Employment'
  | 'Health'
  | 'Agriculture';

export interface TNMinistry {
  id: string;
  name: string;
  nameTA: string; // Tamil name
  category: TNMinistryCategory;
  description: string;
  icon: string; // emoji
  color: string; // CSS gradient
  services: TNService[];
  contactEmail?: string;
  contactPhone?: string;
  website?: string;
  minister?: string;
  headCount?: number;
  activeSchemesCount?: number;
}

export interface TNService {
  id: string;
  name: string;
  nameTA?: string;
  description: string;
  icon: string;
  processingDays?: number;
  fee?: number;
  eligibility?: string;
  documents?: string[];
  applyOnline?: boolean;
}

export interface TNScheme {
  id: string;
  title: string;
  titleTA?: string;
  ministryId: string;
  description: string;
  eligibility: string;
  benefits: string[];
  applicationDeadline?: string;
  totalBeneficiaries?: number;
  amountPerBeneficiary?: number;
  documents?: string[];
  documentsRequired?: string[];
  status: 'Active' | 'Inactive' | 'Upcoming';
  category: TNMinistryCategory;
  applicationUrl?: string;
}

export interface TNApplication {
  id: string;
  schemeId: string;
  schemeName: string;
  ministryName: string;
  applicantName: string;
  submittedAt: string;
  status: 'Pending' | 'Under Review' | 'Approved' | 'Rejected' | 'Completed';
  referenceNumber: string;
  expectedCompletion?: string;
  remarks?: string;
}

export interface TNAnnouncement {
  id: string;
  title: string;
  body: string;
  ministryId?: string;
  ministryName?: string;
  date: string;
  type: 'Scheme' | 'Event' | 'Alert' | 'Policy';
  priority: 'Normal' | 'High' | 'Urgent';
}

// Agriculture Types
export interface FarmerProfile {
  id: string;
  name: string;
  phone: string;
  district: string;
  taluk: string;
  village: string;
  landHolding: number; // in acres
  soilType: string;
  irrigationType: 'Canal' | 'Borewell' | 'Rainfed' | 'Tank';
  crops: string[];
  aadhaar: string;
  registeredAt: string;
  bankAccount?: string;
  ifscCode?: string;
}

export interface CropAdvisory {
  id: string;
  crop: string;
  season: 'Kharif' | 'Rabi' | 'Zaid' | 'Kuruvai' | 'Samba' | 'Navarai';
  month: string;
  advisory: string;
  advisoryTA?: string;
  source: string;
  date?: string;
  actionItems: string[];
}

export interface SoilHealthRecord {
  id: string;
  farmerId: string;
  surveyNumber: string;
  district: string;
  sampleDate: string;
  pH: number;
  nitrogen: 'Low' | 'Medium' | 'High';
  phosphorus: 'Low' | 'Medium' | 'High';
  potassium: 'Low' | 'Medium' | 'High';
  organicCarbon: number;
  recommendation: string;
  nextTestDate?: string;
}

export interface WeatherAlert {
  id: string;
  district: string;
  date: string;
  alertType: 'Drought' | 'Flood' | 'Cyclone' | 'Heatwave' | 'Cold Wave' | 'Rain';
  severity: 'Watch' | 'Warning' | 'Emergency';
  message: string;
  temperature?: number;
  humidity?: number;
  rainfall?: number;
  windSpeed?: number;
}

export interface MarketPrice {
  id: string;
  commodity: string;
  commodityTA?: string;
  market: string;
  district: string;
  date: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  unit: string;
  trend: 'Up' | 'Down' | 'Stable';
  changePercent?: number;
}

export interface CropRecord {
  id: string;
  farmerId: string;
  cropName: string;
  variety: string;
  sowingDate: string;
  expectedHarvest: string;
  areaAcres: number;
  irrigated: boolean;
  predictedYield?: number; // kg/acre
  actualYield?: number;
  season: string;
}

export interface AgriSubsidy {
  id: string;
  name: string;
  nameTA?: string;
  category: 'Seed' | 'Fertilizer' | 'Equipment' | 'Insurance' | 'Loan';
  amount?: number;
  percentSubsidy?: number;
  eligibility: string;
  applicationPeriod: string;
  status: 'Open' | 'Closed' | 'Upcoming';
  documentsRequired: string[];
}

export interface FarmerForumPost {
  id: string;
  authorName: string;
  district: string;
  title: string;
  content: string;
  category: 'Query' | 'Success Story' | 'Alert' | 'Market Info';
  likes: number;
  replies: number;
  createdAt: string;
  tags: string[];
}

export interface AIMinistryRoute {
  intent: string;
  ministry: string;
  ministryId: string;
  suggestedService: string;
  confidence: number;
}

export interface TNAILog {
  id: string;
  userId?: string;
  query: string;
  language: 'en' | 'ta';
  routedTo?: string;
  response: string;
  timestamp: string;
  helpful?: boolean;
}

export interface MinistryStory {
  id: string;
  ministryId: string;
  ministryName: string;
  ministryNameTA: string;
  avatarIcon: string;
  avatarImg?: string;
  avatarBg: string;
  hasUnread: boolean;
  slides: Array<{
    id: string;
    mediaUrl: string;
    mediaType: 'image' | 'infographic';
    caption: string;
    captionTA: string;
    ctaText?: string;
    ctaPage?: Page;
    ctaServiceId?: string;
    timestamp: string;
  }>;
}

export interface MinistryPostComment {
  id: string;
  userName: string;
  userAvatar: string;
  userDistrict: string;
  text: string;
  timestamp: string;
  officialReply?: {
    officialName: string;
    text: string;
    timestamp: string;
  };
}

export interface MinistryPost {
  id: string;
  ministryId: string;
  ministryName: string;
  ministryNameTA: string;
  ministryIcon: string;
  ministryImg?: string;
  district: string;
  timestamp: string;
  isVerified: boolean;
  category: string;
  mediaUrl: string;
  mediaType?: 'image' | 'video_preview' | 'carousel';
  mediaList?: string[];
  headline: string;
  headlineTA: string;
  body: string;
  bodyTA: string;
  highlights: string[];
  hashtags: string[];
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isLiked?: boolean;
  isBookmarked?: boolean;
  comments?: MinistryPostComment[];
  actionBtn?: {
    label: string;
    labelTA: string;
    page?: Page;
    serviceId?: string;
    phone?: string;
  };
}

