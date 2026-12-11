/**
 * Privacy Policy and Terms of Use, in English and Tamil. Written to match what the app really does.
 * DRAFT: have a lawyer review it, and fill in the grievance contact below, before the public launch.
 */
export type LegalSection = { h: string; p: string[] };
export type LegalDoc = { title: string; updated: string; intro: string; sections: LegalSection[] };
export type LegalKind = 'privacy' | 'terms';
type Lang = 'en' | 'ta';

export const LEGAL_CONTACT = 'grievance@unified.example'; // TODO: replace with the real grievance officer address before launch
const UPDATED = '3 December 2026';
const UPDATED_TA = '3 டிசம்பர் 2026';

const en: Record<LegalKind, LegalDoc> = {
  privacy: {
    title: 'Privacy Policy',
    updated: `Last updated ${UPDATED}`,
    intro: 'Unified helps you reach the Tamil Nadu government from one app. This page explains what we collect, why, who sees it and what you can do about it.',
    sections: [
      { h: 'What we collect', p: [
        'Account details: your name, mobile number, password (stored only in scrambled form), Aadhaar number, and your district.',
        'Your location: only when you file a complaint, use the map, or press SOS.',
        'What you send: complaint text, photos and videos, SOS recordings, emergency contacts, and your service applications and payments records.',
        'Using the AI assistants: the questions you type or speak are sent to Google Gemini to produce an answer.',
      ] },
      { h: 'Why we use it', p: [
        'To log you in, route your complaint to the right officers, and show you its progress.',
        'To alert your emergency contacts and the control room when you press SOS.',
        'To process the service you ask for, such as a certificate, a bill or a booking.',
        'We do not sell your data and we do not show advertisements.',
      ] },
      { h: 'Who can see your complaint', p: [
        'When you file a complaint, it appears on the desks of the minister for that department, the MLA of your constituency, and the officers for your area and department (for example the village officer).',
        'They can see what you wrote, the photo or video, the location, and your name and phone number so they can act on it.',
        'The Neighbourhood board shows other citizens only the problem, the place and the support count. It never shows who reported it.',
      ] },
      { h: 'SOS', p: [
        'When you press SOS, your live location and recording go to the control room and your emergency contacts. They are used only to send help.',
      ] },
      { h: 'Where it is kept and for how long', p: [
        'Data is kept on secured servers and in secured cloud storage for photos and videos. We keep your records while your account is active and as long as the law requires for government service records.',
      ] },
      { h: 'Your choices', p: [
        'You can view and correct your profile, remove emergency contacts, and ask us to delete your account. Some government service records must be kept by law and cannot be deleted.',
        'You can turn off location and microphone access in your phone settings. Features that need them will not work.',
      ] },
      { h: 'Children', p: ['Unified is for people aged 18 and over. Parents or guardians may use it for a child with their own account.'] },
      { h: 'Contact', p: [`For questions, corrections or deletion requests write to ${LEGAL_CONTACT}.`] },
    ],
  },
  terms: {
    title: 'Terms of Use',
    updated: `Last updated ${UPDATED}`,
    intro: 'By using Unified you agree to these terms. Please read them once.',
    sections: [
      { h: 'Who can use it', p: ['You must be 18 or older, or use the app with a parent or guardian, and give true details about yourself.'] },
      { h: 'Complaints', p: [
        'File only genuine complaints. Do not file false, abusive or repeated complaints, and do not upload content that is illegal or belongs to someone else.',
        'Filing a complaint does not guarantee a result or a time. Officials decide on it under the rules of their department.',
      ] },
      { h: 'SOS', p: [
        'Use SOS only in a real emergency. Misuse can block the control room from helping someone else and may lead to action under the law.',
        'SOS is an extra tool. In danger, also call 112 directly. We cannot promise that help will arrive in a set time, especially without network.',
      ] },
      { h: 'Government accounts', p: [
        'Minister, MLA and officer logins are issued by the government. They are personal and must not be shared.',
        'A minister can track and add remarks on complaints of their department. The MLA and the responsible officer can change the status. All updates are visible to the citizen and to everyone on that complaint.',
      ] },
      { h: 'AI answers', p: ['The AI assistants give general help and can make mistakes. They are not legal, medical or financial advice. Check important information with the department.'] },
      { h: 'Your account', p: ['Keep your password private. You are responsible for activity on your account. Tell us at once if someone else has used it.'] },
      { h: 'Our limits', p: [
        'We work to keep Unified available but cannot promise it will never fail. To the extent the law allows, we are not responsible for loss caused by outages, third-party services, or decisions of government departments.',
      ] },
      { h: 'Changes and law', p: [
        'We may update these terms and will show the new date here. These terms follow the laws of India, and courts in Tamil Nadu have jurisdiction.',
        `Questions: ${LEGAL_CONTACT}.`,
      ] },
    ],
  },
};

const ta: Record<LegalKind, LegalDoc> = {
  privacy: {
    title: 'தனியுரிமைக் கொள்கை',
    updated: `கடைசியாகப் புதுப்பித்தது ${UPDATED_TA}`,
    intro: 'யூனிஃபைடு மூலம் ஒரே செயலியில் தமிழ்நாடு அரசை அணுகலாம். நாங்கள் எதைச் சேகரிக்கிறோம், ஏன், யார் பார்க்கிறார்கள், நீங்கள் என்ன செய்யலாம் என்பதை இங்கே விளக்குகிறோம்.',
    sections: [
      { h: 'நாங்கள் சேகரிப்பவை', p: [
        'கணக்கு விவரங்கள்: பெயர், கைபேசி எண், கடவுச்சொல் (மறைக்குறியீட்டில் மட்டும்), ஆதார் எண், மாவட்டம்.',
        'உங்கள் இருப்பிடம்: புகார் பதிவு செய்யும்போது, வரைபடம் பயன்படுத்தும்போது அல்லது SOS அழுத்தும்போது மட்டும்.',
        'நீங்கள் அனுப்புவது: புகார் உரை, படங்கள், காணொளிகள், SOS பதிவுகள், அவசரத் தொடர்புகள், சேவை விண்ணப்பங்கள், கட்டணப் பதிவுகள்.',
        'AI உதவியாளர்: நீங்கள் தட்டச்சு செய்யும் அல்லது பேசும் கேள்விகள் பதில் தயாரிக்க Google Gemini-க்கு அனுப்பப்படும்.',
      ] },
      { h: 'ஏன் பயன்படுத்துகிறோம்', p: [
        'உங்களை உள்நுழைய வைக்க, புகாரைச் சரியான அலுவலர்களிடம் சேர்க்க, அதன் முன்னேற்றத்தைக் காட்ட.',
        'SOS அழுத்தும்போது உங்கள் அவசரத் தொடர்புகளுக்கும் கட்டுப்பாட்டு அறைக்கும் எச்சரிக்கை அனுப்ப.',
        'சான்றிதழ், கட்டணம், முன்பதிவு போன்ற நீங்கள் கேட்கும் சேவையை நிறைவேற்ற.',
        'உங்கள் தரவை விற்கமாட்டோம். விளம்பரங்களும் காட்டமாட்டோம்.',
      ] },
      { h: 'உங்கள் புகாரை யார் பார்ப்பார்கள்', p: [
        'புகார் பதிவு செய்ததும் அது அந்தத் துறையின் அமைச்சர், உங்கள் தொகுதியின் எம்.எல்.ஏ, உங்கள் பகுதி மற்றும் துறைக்கான அலுவலர்கள் (எ.கா. கிராம நிர்வாக அலுவலர்) ஆகியோரின் பார்வையில் தோன்றும்.',
        'நடவடிக்கை எடுப்பதற்காக நீங்கள் எழுதியது, படம் அல்லது காணொளி, இடம், உங்கள் பெயர் மற்றும் தொலைபேசி எண் அவர்களுக்குத் தெரியும்.',
        'அக்கம்பக்க பலகை மற்ற குடிமக்களுக்குப் பிரச்சனை, இடம், ஆதரவு எண்ணிக்கை ஆகியவற்றை மட்டுமே காட்டும். புகார் அளித்தவர் யார் என்று காட்டாது.',
      ] },
      { h: 'SOS', p: ['SOS அழுத்தும்போது உங்கள் நேரடி இருப்பிடமும் பதிவும் கட்டுப்பாட்டு அறைக்கும் அவசரத் தொடர்புகளுக்கும் செல்லும். உதவி அனுப்ப மட்டுமே பயன்படுத்தப்படும்.'] },
      { h: 'எங்கே, எவ்வளவு காலம்', p: ['தரவு பாதுகாப்பான சேவையகங்களிலும், படங்கள் காணொளிகள் பாதுகாப்பான மேகச் சேமிப்பிலும் வைக்கப்படும். உங்கள் கணக்கு இயங்கும் வரையிலும், அரசுச் சேவைப் பதிவுகளுக்குச் சட்டம் கோரும் காலம் வரையிலும் வைத்திருப்போம்.'] },
      { h: 'உங்கள் உரிமைகள்', p: [
        'உங்கள் சுயவிவரத்தைப் பார்க்கலாம், திருத்தலாம், அவசரத் தொடர்புகளை நீக்கலாம், கணக்கை நீக்கக் கோரலாம். சில அரசுச் சேவைப் பதிவுகளைச் சட்டப்படி வைத்திருக்க வேண்டியிருப்பதால் அவற்றை நீக்க முடியாது.',
        'தொலைபேசி அமைப்புகளில் இருப்பிடம், மைக்ரோஃபோன் அனுமதியை நிறுத்தலாம். அப்போது அவை தேவைப்படும் வசதிகள் வேலை செய்யாது.',
      ] },
      { h: 'குழந்தைகள்', p: ['யூனிஃபைடு 18 வயதும் அதற்கு மேற்பட்டவர்களுக்கும் உரியது. பெற்றோர் அல்லது பாதுகாவலர் தங்கள் கணக்கிலிருந்து குழந்தைக்காகப் பயன்படுத்தலாம்.'] },
      { h: 'தொடர்புக்கு', p: [`கேள்விகள், திருத்தங்கள், நீக்கக் கோரிக்கைகளுக்கு ${LEGAL_CONTACT} முகவரிக்கு எழுதுங்கள்.`] },
    ],
  },
  terms: {
    title: 'பயன்பாட்டு விதிமுறைகள்',
    updated: `கடைசியாகப் புதுப்பித்தது ${UPDATED_TA}`,
    intro: 'யூனிஃபைடைப் பயன்படுத்துவதன் மூலம் இந்த விதிமுறைகளை ஏற்கிறீர்கள். ஒருமுறை படித்துவிடுங்கள்.',
    sections: [
      { h: 'யார் பயன்படுத்தலாம்', p: ['18 வயது நிறைந்தவர்கள், அல்லது பெற்றோர்/பாதுகாவலருடன் பயன்படுத்துபவர்கள். உங்களைப் பற்றிய உண்மையான விவரங்களைத் தர வேண்டும்.'] },
      { h: 'புகார்கள்', p: [
        'உண்மையான புகார்களை மட்டும் பதிவு செய்யுங்கள். பொய்யான, அவதூறான, மீண்டும் மீண்டும் வரும் புகார்களையும், சட்டவிரோத அல்லது பிறருக்குச் சொந்தமான உள்ளடக்கத்தையும் பதிவேற்றாதீர்கள்.',
        'புகார் அளிப்பதால் குறிப்பிட்ட முடிவோ நேரமோ உறுதியாகாது. துறையின் விதிகளின்படி அலுவலர்கள் முடிவு செய்வார்கள்.',
      ] },
      { h: 'SOS', p: [
        'உண்மையான அவசரத்தில் மட்டும் SOS பயன்படுத்துங்கள். தவறாகப் பயன்படுத்தினால் வேறொருவருக்கு உதவ முடியாமல் போகலாம்; சட்டப்படி நடவடிக்கையும் ஏற்படலாம்.',
        'SOS ஒரு கூடுதல் கருவி. ஆபத்தில் 112-ஐயும் நேரடியாக அழையுங்கள். குறிப்பாக இணைப்பு இல்லாதபோது குறித்த நேரத்தில் உதவி வரும் என்று உறுதி தர இயலாது.',
      ] },
      { h: 'அரசுக் கணக்குகள்', p: [
        'அமைச்சர், எம்.எல்.ஏ, அலுவலர் உள்நுழைவுகளை அரசு வழங்கும். அவை தனிப்பட்டவை; பகிரக்கூடாது.',
        'அமைச்சர் தம் துறையின் புகார்களைக் கண்காணித்து குறிப்பு சேர்க்கலாம். எம்.எல்.ஏ-வும் பொறுப்பு அலுவலரும் நிலையை மாற்றலாம். எல்லாப் புதுப்பிப்புகளும் குடிமகனுக்கும் அந்தப் புகாரில் உள்ள அனைவருக்கும் தெரியும்.',
      ] },
      { h: 'AI பதில்கள்', p: ['AI உதவியாளர்கள் பொதுவான உதவி மட்டுமே தருவார்கள்; தவறு செய்யலாம். இவை சட்ட, மருத்துவ, நிதி ஆலோசனை அல்ல. முக்கியமான தகவல்களைத் துறையிடம் சரிபார்த்துக் கொள்ளுங்கள்.'] },
      { h: 'உங்கள் கணக்கு', p: ['கடவுச்சொல்லை ரகசியமாக வையுங்கள். உங்கள் கணக்கில் நடப்பவற்றுக்கு நீங்களே பொறுப்பு. வேறொருவர் பயன்படுத்தியிருந்தால் உடனே தெரிவியுங்கள்.'] },
      { h: 'எங்கள் வரம்புகள்', p: ['யூனிஃபைடு தடையின்றி இயங்க முயல்கிறோம்; ஆனால் ஒருபோதும் செயலிழக்காது என்று உறுதி தர இயலாது. சட்டம் அனுமதிக்கும் அளவுக்கு, சேவைத் தடங்கல், மூன்றாம் தரப்புச் சேவைகள், அரசுத் துறைகளின் முடிவுகளால் ஏற்படும் இழப்புக்கு நாங்கள் பொறுப்பல்ல.'] },
      { h: 'மாற்றங்களும் சட்டமும்', p: [
        'இந்த விதிமுறைகளை மாற்றலாம்; புதிய தேதி இங்கே காட்டப்படும். இவை இந்தியச் சட்டங்களுக்கு உட்பட்டவை; தமிழ்நாட்டு நீதிமன்றங்களுக்கு அதிகார வரம்பு உண்டு.',
        `கேள்விகள்: ${LEGAL_CONTACT}.`,
      ] },
    ],
  },
};

export const legalDoc = (kind: LegalKind, lang: string): LegalDoc => ((lang === 'ta' ? ta : en) as Record<LegalKind, LegalDoc>)[kind];
