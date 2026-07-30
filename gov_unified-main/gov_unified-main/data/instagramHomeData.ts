import type { MinistryStory, MinistryPost } from '../types';
import { Page } from '../types';

export const TN_DISTRICTS = [
  'Chennai',
  'Coimbatore',
  'Madurai',
  'Salem',
  'Tiruchirappalli',
  'Tirunelveli',
  'Erode',
  'Vellore',
  'Thanjavur',
  'Kanchipuram',
  'Dindigul',
  'Tiruppur',
  'All Tamil Nadu'
];

export const MOCK_MINISTRY_STORIES: MinistryStory[] = [
  {
    id: 'story-agri',
    ministryId: 'agri-farmers',
    ministryName: 'Agriculture & Farmer Welfare',
    ministryNameTA: 'வேளாண்மை - உழவர் நலத்துறை',
    avatarIcon: '🌾',
    avatarImg: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=200&q=80',
    avatarBg: 'bg-emerald-600',
    hasUnread: true,
    slides: [
      {
        id: 's-agri-1',
        mediaUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80',
        mediaType: 'image',
        caption: 'GRAINS Portal Registration Live across all districts! Register your Farmland & Crops today for instant subsidy credit.',
        captionTA: 'அனைத்து மாவட்டங்களிலும் ‘கிரைன்ஸ்’ இணையதள பதிவு நேரலையில் உள்ளது! உங்கள் நிலத்தை பதிவு செய்யவும்.',
        ctaText: 'Open GRAINS Portal',
        ctaPage: Page.TNAgriculture,
        timestamp: '15m ago',
      },
      {
        id: 's-agri-2',
        mediaUrl: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=800&q=80',
        mediaType: 'image',
        caption: 'Free Solar Agriculture Pump Scheme: 80% subsidy for small and marginal farmers.',
        captionTA: 'இலவச சூரிய சக்தி பம்ப் திட்டம்: சிறு விவசாயிகளுக்கு 80% மானியம்.',
        ctaText: 'Apply for Solar Pump',
        ctaPage: Page.TNAgriculture,
        timestamp: '1h ago',
      }
    ]
  },
  {
    id: 'story-health',
    ministryId: 'health',
    ministryName: 'Health & Family Welfare',
    ministryNameTA: 'சுகாதாரம் & குடும்ப நலன்',
    avatarIcon: '🏥',
    avatarImg: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=200&q=80',
    avatarBg: 'bg-rose-600',
    hasUnread: true,
    slides: [
      {
        id: 's-health-1',
        mediaUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80',
        mediaType: 'image',
        caption: 'CMCHIS Hospital Coverage upgraded to ₹5 Lakhs cashless treatment across 1,800+ empanelled hospitals.',
        captionTA: 'முதலமைச்சரின் விரிவான மருத்துவக் காப்பீட்டுத் திட்டம் ₹5 லட்சமாக உயர்த்தப்பட்டுள்ளது.',
        ctaText: 'Download CMCHIS Card',
        ctaServiceId: 'cmchis-card',
        timestamp: '30m ago',
      }
    ]
  },
  {
    id: 'story-edu',
    ministryId: 'school-edu',
    ministryName: 'School Education Department',
    ministryNameTA: 'பள்ளிக் கல்வித் துறை',
    avatarIcon: '📚',
    avatarImg: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=200&q=80',
    avatarBg: 'bg-indigo-600',
    hasUnread: true,
    slides: [
      {
        id: 's-edu-1',
        mediaUrl: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=800&q=80',
        mediaType: 'image',
        caption: 'Chief Minister’s Breakfast Scheme expanded to 31,000 government primary schools!',
        captionTA: 'முதலமைச்சரின் காலை உணவுத் திட்டம் 31,000 அரசு தொடக்கப் பள்ளிகளுக்கு விரிவாக்கம்!',
        ctaText: 'View Menu & Centers',
        ctaServiceId: 'breakfast-scheme',
        timestamp: '45m ago',
      }
    ]
  },
  {
    id: 'story-transport',
    ministryId: 'transport',
    ministryName: 'Transport Department',
    ministryNameTA: 'போக்குவரத்துத் துறை',
    avatarIcon: '🚌',
    avatarImg: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=200&q=80',
    avatarBg: 'bg-amber-600',
    hasUnread: true,
    slides: [
      {
        id: 's-trans-1',
        mediaUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80',
        mediaType: 'image',
        caption: '1,000 New Electric Buses flagged off for intra-city routes with contactless digital smart passes.',
        captionTA: '1,000 புதிய மின்சார பேருந்துகள் மற்றும் டிஜிட்டல் ஸ்மார்ட் பாஸ் அறிமுகம்!',
        ctaText: 'Book Bus Pass',
        ctaServiceId: 'TransportInfoPage',
        timestamp: '2h ago',
      }
    ]
  },
  {
    id: 'story-power',
    ministryId: 'energy-tneb',
    ministryName: 'Energy & TANGEDCO',
    ministryNameTA: 'மின்சாரத் துறை (TANGEDCO)',
    avatarIcon: '⚡',
    avatarImg: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=200&q=80',
    avatarBg: 'bg-yellow-600',
    hasUnread: false,
    slides: [
      {
        id: 's-power-1',
        mediaUrl: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=800&q=80',
        mediaType: 'image',
        caption: 'Instant UPI Bill Payments live on UNIFIED portal with zero transaction fees.',
        captionTA: 'UNIFIED செயலியில் மின் கட்டணம் செலுத்த உடனடி UPI வசதி.',
        ctaText: 'Pay TNEB Bill',
        ctaServiceId: 'WaterPowerPage',
        timestamp: '3h ago',
      }
    ]
  },
  {
    id: 'story-welfare',
    ministryId: 'social-welfare',
    ministryName: 'Social Welfare & Women',
    ministryNameTA: 'சமூக நலன் மற்றும் மகளிர் உரிமை',
    avatarIcon: '🎀',
    avatarImg: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    avatarBg: 'bg-pink-600',
    hasUnread: true,
    slides: [
      {
        id: 's-wel-1',
        mediaUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
        mediaType: 'image',
        caption: 'Kalaignar Magalir Urimai Thogai: Monthly ₹1,000 status update portal active.',
        captionTA: 'கலைஞர் மகளிர் உரிமைத் தொகை: மாதந்தோறும் ₹1,000 நிலை அறியலாம்.',
        ctaText: 'Check Payment Status',
        ctaServiceId: 'kmut-app',
        timestamp: '4h ago',
      }
    ]
  },
  {
    id: 'story-revenue',
    ministryId: 'revenue-disaster',
    ministryName: 'Revenue & Patta Chitta',
    ministryNameTA: 'வருவாய் மற்றும் பேரிடர் மேலாண்மை',
    avatarIcon: '📜',
    avatarImg: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=200&q=80',
    avatarBg: 'bg-stone-700',
    hasUnread: false,
    slides: [
      {
        id: 's-rev-1',
        mediaUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
        mediaType: 'image',
        caption: 'Instant digital Patta Chitta download with QR verification.',
        captionTA: 'QR குறியீட்டுடன் கூடிய பட்டா சிட்டா சான்றிதழ் பெறலாம்.',
        ctaText: 'Download Patta',
        ctaServiceId: 'LandRecordsPage',
        timestamp: '5h ago',
      }
    ]
  },
  {
    id: 'story-anti-bribe',
    ministryId: 'vigilance-anti-corruption',
    ministryName: 'DVAC Anti-Corruption Squad',
    ministryNameTA: 'லஞ்ச ஒழிப்பு மற்றும் கண்காணிப்பு இயக்கம்',
    avatarIcon: '🛡️',
    avatarImg: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=200&q=80',
    avatarBg: 'bg-red-700',
    hasUnread: true,
    slides: [
      {
        id: 's-dvac-1',
        mediaUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=800&q=80',
        mediaType: 'image',
        caption: 'Report Bribery safely with 100% Confidential Live Video Proof to DVAC Hotline.',
        captionTA: 'லஞ்சம் கேட்கப்பட்டால் ரகசியமாக நேரலை வீடியோ ஆதாரம் பதிவு செய்யுங்கள்.',
        ctaText: 'Open Bribe Recorder',
        timestamp: 'Just now',
      }
    ]
  }
];

export const MOCK_MINISTRY_POSTS: MinistryPost[] = [
  {
    id: 'post-1',
    ministryId: 'social-welfare',
    ministryName: 'Ministry of Social Welfare & Women Empowerment',
    ministryNameTA: 'சமூக நலன் மற்றும் மகளிர் உரிமைத் துறை',
    ministryIcon: '🎀',
    ministryImg: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    district: 'Chennai',
    timestamp: '2 hours ago',
    isVerified: true,
    category: 'Welfare Scheme',
    mediaUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1000&q=80',
    headline: 'Kalaignar Magalir Urimai Thogai: Monthly ₹1,000 Credit Direct to Bank Account',
    headlineTA: 'கலைஞர் மகளிர் உரிமைத் தொகை: மாத ₹1,000 வங்கி கணக்கில் நேரடியாக செலுத்தல்!',
    body: 'Over 1.15 Crore eligible women heads of families across Chennai & Tamil Nadu have received their monthly ₹1,000 assistance via Direct Benefit Transfer (DBT). SMS alerts dispatched to all registered mobile numbers.',
    bodyTA: 'சென்னை மற்றும் தமிழ்நாடு முழுவதும் உள்ள 1.15 கோடிக்கும் அதிகமான தகுதியுள்ள குடும்பத் தலைவிகளுக்கு ஆகஸ்ட் மாத நிதியுதவி நேரடி வங்கிப் பரிமாற்றம் மூலம் செலுத்தப்பட்டுள்ளது.',
    highlights: [
      '₹1,000 Monthly Direct Credit',
      'Instant Aadhaar SMS Confirmation',
      'Grievance Redressal open at E-Sevai Centers'
    ],
    hashtags: ['#MagalirUrimaiThogai', '#ChennaiDistrict', '#TNGovtWelfare', '#34Ministries'],
    likesCount: 14200,
    commentsCount: 842,
    sharesCount: 1950,
    isLiked: true,
    isBookmarked: false,
    comments: [
      {
        id: 'c1',
        userName: 'Lakshmi Narayanan',
        userAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80',
        userDistrict: 'Chennai',
        text: 'Received ₹1000 today in SBI account! Very quick SMS notification.',
        timestamp: '1h ago',
        officialReply: {
          officialName: 'Social Welfare Officer - Chennai',
          text: 'Thank you Lakshmi! For any account update queries, please contact nearest e-Sevai center.',
          timestamp: '45m ago'
        }
      },
      {
        id: 'c2',
        userName: 'Anitha Rajan',
        userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80',
        userDistrict: 'Chennai',
        text: 'Where to re-submit Aadhaar link if bank transfer failed?',
        timestamp: '30m ago'
      }
    ],
    actionBtn: {
      label: 'Check Application Status',
      labelTA: 'விண்ணப்ப நிலை பார்க்க',
      serviceId: 'kmut-app'
    }
  },
  {
    id: 'post-2',
    ministryId: 'agri-farmers',
    ministryName: 'Ministry of Agriculture & Farmer Welfare',
    ministryNameTA: 'வேளாண்மை மற்றும் உழவர் நலத் துறை',
    ministryIcon: '🌾',
    ministryImg: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=200&q=80',
    district: 'Coimbatore',
    timestamp: '4 hours ago',
    isVerified: true,
    category: 'District Crop Update',
    mediaUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1000&q=80',
    headline: 'Coimbatore District Monsoon Crop Advisory & Insurance Registration Open',
    headlineTA: 'கோயம்புத்தூர் மாவட்ட பருவமழை பயிர் ஆலோசனைகள் மற்றும் பயிர் காப்பீடு பதிவு!',
    body: 'Coimbatore Agriculture Department urges Paddy and Maize farmers to complete PM Fasal Bima Yojana crop insurance before August 15. Special kiosks set up at all Block Development Offices.',
    bodyTA: 'கோயம்புத்தூர் மாவட்டத்தில் நெல் மற்றும் சோளம் சாகுபடி செய்யும் விவசாயிகள் ஆகஸ்ட் 15-க்குள் பயிர் காப்பீடு செய்ய கேட்டுக் கொள்ளப்படுகிறார்கள்.',
    highlights: [
      'PMFBY Crop Insurance Deadline: Aug 15',
      'Free Soil Testing Kits at Block Centers',
      '90% Drip Irrigation Subsidy Available'
    ],
    hashtags: ['#CoimbatoreAgri', '#CropInsurance2026', '#GRAINS', '#TNAgriculture'],
    likesCount: 9850,
    commentsCount: 310,
    sharesCount: 1120,
    isLiked: false,
    isBookmarked: true,
    comments: [
      {
        id: 'c3',
        userName: 'Murugan G',
        userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
        userDistrict: 'Coimbatore',
        text: 'Can we apply through mobile phone via GRAINS portal?',
        timestamp: '2h ago',
        officialReply: {
          officialName: 'Coimbatore Agri Extension Officer',
          text: 'Yes Murugan! Tap the "Register Crop Insurance" button on this post directly.',
          timestamp: '1h ago'
        }
      }
    ],
    actionBtn: {
      label: 'Register Crop Insurance',
      labelTA: 'காப்பீடு பதிவு செய்ய',
      page: Page.TNAgriculture
    }
  },
  {
    id: 'post-3',
    ministryId: 'health',
    ministryName: 'Health, Medical Education & Family Welfare',
    ministryNameTA: 'சுகாதாரம் மற்றும் குடும்ப நலத் துறை',
    ministryIcon: '🏥',
    ministryImg: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=200&q=80',
    district: 'Madurai',
    timestamp: '6 hours ago',
    isVerified: true,
    category: 'Healthcare Alert',
    mediaUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=1000&q=80',
    headline: 'Madurai GH inaugurates Super-Specialty Cardiac & Dialysis Wing',
    headlineTA: 'மதுரை அரசு ராஜாஜி மருத்துவமனையில் புதிய உயர் சிறப்பு இதய மற்றும் டயாலிசிஸ் பிரிவு திறப்பு!',
    body: 'Madurai Government Rajaji Hospital opens 24x7 state-of-the-art free Cardiology ICU and 40-bed Dialysis unit with zero waiting list under CMCHIS insurance coverage.',
    bodyTA: 'மதுரை அரசு ராஜாஜி மருத்துவமனையில் 24 மணி நேர இலவச இதய சிகிச்சை பிரிவு மற்றும் 40 படுக்கைகள் கொண்ட டயாலிசிஸ் பிரிவு தொடங்கப்பட்டுள்ளது.',
    highlights: [
      '24/7 Free Emergency Cardiac Care',
      '40-Bed Free Dialysis Unit',
      'Direct CMCHIS Card Counter at Gate 2'
    ],
    hashtags: ['#MaduraiHealth', '#MakkalaiThediMaruthuvam', '#CMCHIS', '#TNHospitals'],
    likesCount: 18400,
    commentsCount: 520,
    sharesCount: 2400,
    isLiked: true,
    isBookmarked: false,
    comments: [],
    actionBtn: {
      label: 'Find Nearby Blood & Beds',
      labelTA: 'அருகிலுள்ள மருத்துவமனை அறிய',
      serviceId: 'FindBloodBanksPage'
    }
  },
  {
    id: 'post-4',
    ministryId: 'school-edu',
    ministryName: 'School Education Department',
    ministryNameTA: 'பள்ளிக் கல்வித் துறை',
    ministryIcon: '📚',
    ministryImg: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=200&q=80',
    district: 'Salem',
    timestamp: '8 hours ago',
    isVerified: true,
    category: 'Education Welfare',
    mediaUrl: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1000&q=80',
    headline: 'Salem District Launches Smart Classroom & Robotics Labs across 120 Govt High Schools',
    headlineTA: 'சேலம் மாவட்டத்தில் 120 அரசுப் பள்ளிகளில் புதிய ஸ்மார்ட் வகுப்பறைகள் & ரோபாட்டிக்ஸ் ஆய்வகங்கள்!',
    body: 'Students in Salem District government schools receive AI-enabled smart boards, STEM robotics kits, and high-speed internet under Namma School Foundation initiative.',
    bodyTA: 'சேலம் அரசு உயர்நிலை மற்றும் மேல்நிலைப் பள்ளிகளில் நவீன ஸ்மார்ட் பலகைகள் மற்றும் கணிப்பொறி ஆய்வகங்கள் அமைக்கப்பட்டன.',
    highlights: [
      '120 Govt Schools Upgraded',
      'Free Coding & AI Training for Classes 6-12',
      'Namma School Corporate Partnership'
    ],
    hashtags: ['#SalemSchools', '#SmartClassroom', '#TNSchoolEdu', '#NammaSchool'],
    likesCount: 7600,
    commentsCount: 190,
    sharesCount: 890,
    isLiked: false,
    isBookmarked: false,
    comments: [],
    actionBtn: {
      label: 'Track School Admissions',
      labelTA: 'பள்ளி சேர்க்கை அறிய',
      serviceId: 'SchoolAdmissionsPage'
    }
  },
  {
    id: 'post-5',
    ministryId: 'transport',
    ministryName: 'State Transport Corporation (TNSTC)',
    ministryNameTA: 'தமிழ்நாடு அரசுப் போக்குவரத்துத் கழகம்',
    ministryIcon: '🚌',
    ministryImg: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=200&q=80',
    district: 'Tiruchirappalli',
    timestamp: '10 hours ago',
    isVerified: true,
    category: 'Public Transport',
    mediaUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1000&q=80',
    headline: 'Trichy Central Bus Stand Live Electric Bus Tracking & QR Smart Pass Enabled',
    headlineTA: 'திருச்சி மத்திய பேருந்து நிலையத்தில் நேரலை பஸ் டிராக்கிங் & QR ஸ்மாா்ட் பாஸ் வசதி!',
    body: 'Passengers in Tiruchirappalli can now track real-time bus locations on UNIFIED app and enjoy cashless tap-and-pay travel across all city routes.',
    bodyTA: 'திருச்சியில் அனைத்து நகர பேருந்துகளின் நேரலை இருப்பிடத்தை செயலியில் அறியலாம்.',
    highlights: [
      'Live GPS Bus Tracking in Trichy',
      'Free Bus Travel for Women & Students',
      'Contactless UPI Tap-Pay'
    ],
    hashtags: ['#TrichyBus', '#TNSTC', '#SmartTransport', '#TNGovt'],
    likesCount: 11200,
    commentsCount: 410,
    sharesCount: 1530,
    isLiked: true,
    isBookmarked: true,
    comments: [],
    actionBtn: {
      label: 'View Live Bus Schedules',
      labelTA: 'பேருந்து அட்டவணை பார்க்க',
      serviceId: 'TransportInfoPage'
    }
  },
  {
    id: 'post-6',
    ministryId: 'vigilance-anti-corruption',
    ministryName: 'Directorate of Vigilance & Anti-Corruption (DVAC)',
    ministryNameTA: 'லஞ்ச ஒழிப்பு மற்றும் கண்காணிப்பு இயக்கம் (DVAC)',
    ministryIcon: '🛡️',
    ministryImg: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=200&q=80',
    district: 'Chennai',
    timestamp: '12 hours ago',
    isVerified: true,
    category: 'Vigilance & Anti-Bribery',
    mediaUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1000&q=80',
    headline: 'DVAC Anti-Bribery Live Video Proof Whistleblower Feature Deployed Across All 38 Districts',
    headlineTA: '38 மாவட்டங்களிலும் லஞ்ச ஒழிப்பு நேரலை வீடியோ பதிவு வசதி தொடக்கம்!',
    body: 'Citizens can record encrypted live video proof of any bribe demands with automatic location tagging. Complete anonymity is guaranteed by law. Direct hotline 1800-425-8888.',
    bodyTA: 'பொதுமக்கள் எந்தவொரு அரசு அலுவலகத்திலும் லஞ்சம் கேட்கப்பட்டால், இந்த செயலியில் உள்ள கேமரா பொத்தானை அழுத்தி வீடியோ பதிவு செய்யலாம்.',
    highlights: [
      '100% Identity Protection Guaranteed',
      'Automated GPS & Timestamp Encryption',
      'DVAC Flying Squad Action within 24h'
    ],
    hashtags: ['#ZeroToleranceBribery', '#DVACTamilNadu', '#CleanGovernance', '#AntiCorruption'],
    likesCount: 24500,
    commentsCount: 1120,
    sharesCount: 4800,
    isLiked: true,
    isBookmarked: true,
    comments: [],
    actionBtn: {
      label: 'Record Bribe Video Proof Now',
      labelTA: 'நேரலை லஞ்ச வீடியோ பதிவு',
      phone: '1800-425-8888'
    }
  }
];
