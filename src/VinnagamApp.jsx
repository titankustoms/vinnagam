import React, { useState, useEffect, useMemo } from 'react';
import {
  Globe, Shield, Trees, Wrench, Users, Heart, Calendar, Image as ImageIcon,
  Video, FileText, Upload, Trash2, CheckCircle, AlertCircle, MapPin, Phone,
  Mail, Share2, UserPlus, LogIn, LogOut, Send, ChevronLeft, ChevronRight,
  Award, Lock, Eye, Search, Menu, X, Building2, Sparkles, UserCheck, Plus
} from 'lucide-react';

// --- BILINGUAL DICTIONARY (EN / TA) ---
const TRANSLATIONS = {
  en: {
    brandTitle: 'VINNAGAM',
    brandSub: 'THIRUVENGADAMPALAYAM SUDUKADU MEETPU ARAKATTALAI',
    motto: 'Integrated and Sustainable Cemetery & Crematorium Infrastructure Development, Protection and Maintenance Corporation',
    tagline: 'Dignified Final Journey for Everyone.',
    navHome: 'Home',
    navObituaries: 'Obituaries',
    navGallery: 'Gallery',
    navBearers: 'Office Bearers',
    navVault: 'My Family & Vault',
    navQuery: 'Write To Team',
    navHandover: 'Developer Docs',
    btnRegister: 'Family Registration',
    btnLogin: 'Member Login',
    btnLogout: 'Logout',
    villageProgressTitle: 'Thiruvengadampalayam Village Onboarding Drive',
    villageProgressSub: 'Uniting all ~500 families for dignified community infrastructure & digital family records',
    familiesRegistered: 'Families Onboarded',
    targetFamilies: '500 Village Families',
    copyReferral: 'Copy Family Referral Link',
    copied: 'Referral Link Copied!',
    visionTitle: 'Our Vision',
    visionQuote: '"Even death must happen with dignity. Every soul's final journey — irrespective of caste, religion, or wealth — must conclude in a clean, safe, and respectful sanctuary. Not just Thiruvengadampalayam, every village in Tamil Nadu must transform its crematorium from a place of fear into a sacred, well-maintained place of peace."',
    visionStatement: 'To create integrated, sustainable, clean and dignified cemetery and crematorium infrastructure across Tamil Nadu, ensuring every deceased person receives a respectful final journey irrespective of caste, religion and economic status, while protecting burial grounds from encroachment for future generations.',
    missionTitle: 'Mission — What We Do',
    m1Title: '1. Development (மேம்பாடு)',
    m1Desc: 'Constructing paved approach roads, compound walls, clean water supply, solar lighting, cremation platforms, and dignified waiting sheds.',
    m2Title: '2. Protection (பாதுகாப்பு)',
    m2Desc: 'Reclaiming cemetery & burial lands from encroachments, fencing boundaries, and regularizing revenue & government records.',
    m3Title: '3. Maintenance (பராமரிப்பு)',
    m3Desc: 'Daily sanitation, native tree plantation, rainwater harvesting, and eco-friendly sustainable upkeep.',
    newsSliderTitle: 'Latest Trust News & Infrastructure Updates',
    obituarySliderTitle: 'Recent Obituaries (Active 30-Day Memorials)',
    obituarySliderNote: 'Displayed for 30 days on Home, then automatically archived chronologically in Obituaries tab.',
    viewAllObituaries: 'View Full Date-Wise Obituary Archive',
    daysRemaining: 'days left on Home',
    archivedLabel: 'Archived (>30 Days)',
    galleryTitle: 'Adaptive Photo & Video Gallery',
    gallerySub: 'Smart aspect-ratio layout preserving portrait, landscape, and video proportions cleanly',
    filterAll: 'All Media',
    filterPhotos: 'Photos',
    filterVideos: 'Videos',
    bearersTitle: 'Trust Governance & Office Bearers',
    bearersSub: 'Structured 5-tier leadership ensuring transparency, village participation, and government coordination',
    queryTitle: 'Write to Office Bearers & Volunteers',
    querySub: 'Select a team to send an instant notification. A copy is automatically dispatched to admin@vinnagam.org.',
    vaultTitle: 'Family Profile & 20MB Secure Certificate Vault',
    vaultSub: 'Store birth, death, community, land, and educational certificates safely for instant family access.',
    adminAddrTitle: 'Administration Office',
    termsLabel: 'I agree to the Vinnagam Trust Terms & Conditions, Privacy Policy, and Consent for Family Data & Document Storage.',
    rationUniqueNote: 'Ration Card Number must be unique per household. Family members share the same Ration Card.'
  },
  ta: {
    brandTitle: 'விண்ணகம்',
    brandSub: 'திருவேங்கிடம்பாளையம் சுடுகாடு மீட்பு அறக்கட்டளை',
    motto: 'ஒருங்கிணைந்த மற்றும் நிலையான கல்லறை & சுடுகாட்டு உள்கட்டமைப்பு மேம்பாடு, பாதுகாப்பு மற்றும் பராமரிப்பு நிறுவனம் (அறக்கட்டளை)',
    tagline: 'கண்ணியமான இறுதிப் பயணம் - ஒவ்வொருவருக்கும் உரிமை.',
    navHome: 'முகப்பு',
    navObituaries: 'நினைவஞ்சலி',
    navGallery: 'புகைப்படம் & வீடியோ',
    navBearers: 'நிர்வாகிகள்',
    navVault: 'குடும்பம் & ஆவணப் பெட்டகம்',
    navQuery: 'குழுவிற்கு எழுதுக',
    navHandover: 'தொழில்நுட்ப ஆவணம்',
    btnRegister: 'குடும்பப் பதிவு',
    btnLogin: 'உள்நுழைக',
    btnLogout: 'வெளியேறு',
    villageProgressTitle: 'திருவேங்கிடம்பாளையம் கிராம குடும்ப இணைப்பு இயக்கம்',
    villageProgressSub: 'கிராமத்தின் ~500 குடும்பங்களையும் ஒன்றிணைத்து கண்ணியமான உள்கட்டமைப்பு & டிஜிட்டல் ஆவணப் பாதுகாப்பு',
    familiesRegistered: 'இணைந்த குடும்பங்கள்',
    targetFamilies: '500 கிராமக் குடும்பங்கள்',
    copyReferral: 'பரிந்துரை இணைப்பை நகலெடு',
    copied: 'இணைப்பு நகலெடுக்கப்பட்டது!',
    visionTitle: 'பார்வை (VISION)',
    visionQuote: '"மரணம் கூட கண்ணியத்துடன் நிகழ வேண்டும். ஒவ்வொரு உயிரின் இறுதிப் பயணமும் - சாதி, மதம், பணம் என்ற வேறுபாடின்றி - தூய்மையான, பாதுகாப்பான, மரியாதைக்குரிய ஒரு இடத்தில் நிறைவு பெற வேண்டும். திருவேங்கிடம்பாளையம் மட்டுமல்ல, தமிழகத்தின் ஒவ்வொரு கிராமத்திலும் சுடுகாடு என்பது பயப்படும் இடமாக அல்ல, புனிதமான, பராமரிக்கப்பட்ட அமைதியான இடமாக மாற வேண்டும் - அதுவே எங்கள் இலட்சியம்."',
    visionStatement: 'சாதி, மதம், பொருளாதார நிலை என எந்த வேறுபாடும் இன்றி, ஒவ்வொரு மனிதருக்கும் கண்ணியமான இறுதிச் சடங்கு கிடைக்கும் வகையில், தூய்மையான, நிலையான, ஒருங்கிணைந்த சுடுகாடு மற்றும் கல்லறை உள்கட்டமைப்பை உருவாக்கி, அதை ஆக்கிரமிப்பில் இருந்து பாதுகாத்து, வருங்கால சந்ததியினருக்காக பராமரிப்பதே எங்கள் இலக்கு.',
    missionTitle: 'MISSION - நாம் என்ன செய்வோம்?',
    m1Title: '1. மேம்பாடு (Development)',
    m1Desc: 'சுடுகாடு மற்றும் கல்லறைகளில் சாலை, சுற்றுச்சுவர், தண்ணீர், விளக்கு, மேடை, காத்திருக்கும் கொட்டகை அமைத்தல்.',
    m2Title: '2. பாதுகாப்பு (Protection)',
    m2Desc: 'சுடுகாடு நிலங்களை ஆக்கிரமிப்பில் இருந்து மீட்டு, பாதுகாத்து, அரசு பதிவுகளில் முறைப்படுத்துதல்.',
    m3Title: '3. பராமரிப்பு (Maintenance)',
    m3Desc: 'தினசரி தூய்மை, மரம் வளர்த்தல், மழைநீர் சேகரிப்பு, சுற்றுச்சூழலுக்கு உகந்த நிலையான பராமரிப்பு.',
    newsSliderTitle: 'அறக்கட்டளை செய்திகள் & பணிகள்',
    obituarySliderTitle: 'சமீபத்திய நினைவஞ்சலிகள் (30 நாட்கள் முகப்புப் பதிவு)',
    obituarySliderNote: '30 நாட்களுக்கு முகப்புப் பக்கத்திலும், பின்னர் தேதி வாரியாக நினைவஞ்சலிப் பகுதியிலும் வரிசைப்படுத்தப்படும்.',
    viewAllObituaries: 'அனைத்து நினைவஞ்சலிகளையும் காண்க (தேதி வாரியாக)',
    daysRemaining: 'நாட்கள் முகப்பில் இருக்கும்',
    archivedLabel: 'காப்பகம் (>30 நாட்கள்)',
    galleryTitle: 'புகைப்படம் மற்றும் வீடியோ தொகுப்பு',
    gallerySub: 'எந்த அளவிலான புகைப்படம் மற்றும் வீடியோவையும் அழகாகக் காட்டும் நவீன வடிவமைப்பு',
    filterAll: 'அனைத்தும்',
    filterPhotos: 'புகைப்படங்கள்',
    filterVideos: 'வீடியோக்கள்',
    bearersTitle: 'அறக்கட்டளை நிர்வாகிகள் & தன்னார்வலர்கள்',
    bearersSub: 'வெளிப்படைத்தன்மை மற்றும் அரசு ஒருங்கிணைப்பிற்கான 5-நிலை நிர்வாக அமைப்பு',
    queryTitle: 'நிர்வாகிகள் மற்றும் தன்னார்வலர்களுக்கு செய்தி அனுப்பவும்',
    querySub: 'நீங்கள் தேர்ந்தெடுக்கும் குழுவிற்கு உடனடி அறிவிப்பு செல்லும். நகல் admin@vinnagam.org மின்னஞ்சலுக்கு அனுப்பப்படும்.',
    vaultTitle: 'குடும்ப விவரம் & 20MB பாதுகாப்பான ஆவணப் பெட்டகம்',
    vaultSub: 'பிறப்பு, இறப்பு, சாதி, பட்டா மற்றும் கல்விச் சான்றிதழ்களை பாதுகாப்பாக சேமித்து பயன்படுத்தலாம்.',
    adminAddrTitle: 'நிர்வாக அலுவலக முகவரி',
    termsLabel: 'விண்ணகம் அறக்கட்டளையின் விதிமுறைகள், தரவு பாதுகாப்பு கொள்கை மற்றும் ஆவண சேமிப்பு நிபந்தனைகளை ஏற்கிறேன்.',
    rationUniqueNote: 'ஒவ்வொரு குடும்பத்திற்கும் தனித்துவமான குடும்ப அட்டை (Ration Card) எண் அவசியம்.'
  }
};

// --- INITIAL SEED DATA ---
const INITIAL_NEWS = [
  {
    id: 1,
    date: '2026-11-20',
    tagEn: 'Infrastructure Milestone',
    tagTa: 'உள்கட்டமைப்பு மைல்கல்',
    titleEn: 'Compound Wall & Solar Streetlight Installation Completed at North Wing',
    titleTa: 'வடக்குப் பகுதியில் சுற்றுச்சுவர் மற்றும் சூரிய ஒளி மின்விளக்குகள் அமைக்கும் பணி நிறைவு',
    descEn: 'Over 420 meters of protective perimeter wall and 14 high-mast solar lamps installed with community contributions.',
    descTa: 'பொதுமக்கள் பங்களிப்புடன் 420 மீட்டர் பாதுகாப்பு சுற்றுச்சுவர் மற்றும் 14 சூரிய ஒளி விளக்குகள் நிறுவப்பட்டுள்ளன.',
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 2,
    date: '2026-11-12',
    tagEn: 'Green Initiative',
    tagTa: 'பசுமைத் திட்டம்',
    titleEn: '250 Native Shade Trees & Rainwater Harvesting Pits Inaugurated',
    titleTa: '250 நாட்டு மரக்கன்றுகள் நடவு மற்றும் மழைநீர் சேகரிப்புத் தொட்டிகள் தொடக்கம்',
    descEn: 'Volunteers planted Neem, Pongamia, and Banyan saplings alongside percolation wells for sustainable groundwater recharge.',
    descTa: 'தன்னார்வலர்கள் வேம்பு, புங்கன் மற்றும் ஆலமரக் கன்றுகளுடன் மழைநீர் சேகரிப்பு கட்டமைப்புகளை உருவாக்கினர்.',
    image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 3,
    date: '2026-11-02',
    tagEn: 'Land Protection',
    tagTa: 'நிலப் பாதுகாப்பு',
    titleEn: 'Digital Revenue Survey & Boundary Stone Marking Completed',
    titleTa: 'டிஜிட்டல் நில அளவை மற்றும் எல்லைக் கற்கள் நடும் பணி நிறைவு',
    descEn: 'Government Connecting Volunteers coordinated with Perundurai Taluk officials to formalize all burial ground survey records.',
    descTa: 'பெருந்துறை வட்டாட்சியர் அலுவலகத்துடன் இணைந்து சுடுகாட்டு நில ஆவணங்கள் முறைப்படுத்தப்பட்டன.',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80'
  }
];

const TODAY = new Date('2026-11-27T00:00:00');
const daysAgoDate = (days) => {
  const d = new Date(TODAY);
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
};

const INITIAL_OBITUARIES = [
  {
    id: 'ob-1',
    nameEn: 'Late Thiru. K. Subramanian',
    nameTa: 'அமரர் திரு. க. சுப்பிரமணியன்',
    age: 78,
    street: 'Tank Street, T V Palayam',
    passedDate: daysAgoDate(4),
    tributeEn: 'Retired Teacher & Founding Elder who dedicated his life to village harmony and education.',
    tributeTa: 'ஓய்வு பெற்ற ஆசிரியர் மற்றும் கிராம ஒற்றுமைக்காக உழைத்த மூத்த குடிமகன்.',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&h=500&q=80'
  },
  {
    id: 'ob-2',
    nameEn: 'Late Thirumathi. Meenakshi Ammal',
    nameTa: 'அமரர் திருமதி. மீனாட்சி அம்மாள்',
    age: 84,
    street: 'South Street, T V Palayam',
    passedDate: daysAgoDate(12),
    tributeEn: 'Beloved matriarch known for her generosity and temple service across Perundurai.',
    tributeTa: 'அன்பும் ஈகை குணமும் கொண்ட தாயார். ஆன்மா சாந்தியடைய பிரார்த்திக்கிறோம்.',
    photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&h=500&q=80'
  },
  {
    id: 'ob-3',
    nameEn: 'Late Thiru. R. Palanisamy',
    nameTa: 'அமரர் திரு. ரா. பழனிசாமி',
    age: 69,
    street: 'West Garden, T V Palayam',
    passedDate: daysAgoDate(23),
    tributeEn: 'Progressive farmer and early supporter of the Sudukadu Meetpu Arakattalai green drive.',
    tributeTa: 'முன்னோடி விவசாயி மற்றும் சுடுகாடு மீட்பு அறக்கட்டளையின் ஆரம்பகால ஆதரவாளர்.',
    photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=500&h=500&q=80'
  },
  {
    id: 'ob-4',
    nameEn: 'Late Thiru. M. Nachimuthu',
    nameTa: 'அமரர் திரு. மு. நாச்சிமுத்து',
    age: 81,
    street: 'East Colony, T V Palayam',
    passedDate: daysAgoDate(45),
    tributeEn: 'Respected elder remembered fondly by his children, grandchildren, and the entire village.',
    tributeTa: 'குடும்பத்தினர் மற்றும் கிராம மக்களால் என்றும் நினைவுகூரப்படும் பெரியவர்.',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&h=500&q=80'
  },
  {
    id: 'ob-5',
    nameEn: 'Late Thirumathi. Saraswathi',
    nameTa: 'அமரர் திருமதி. சரஸ்வதி',
    age: 74,
    street: 'Perundurai Main Road, T V Palayam',
    passedDate: daysAgoDate(68),
    tributeEn: 'Forever in our hearts for her kindness and devotion to community welfare.',
    tributeTa: 'கிராம நலனில் அக்கறை கொண்ட அன்புள்ளம் கொண்டவர்.',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&h=500&q=80'
  }
];

const INITIAL_GALLERY = [
  {
    id: 'g1',
    type: 'image',
    orientation: 'landscape',
    titleEn: 'New Waiting Hall & Resting Pavilion',
    titleTa: 'புதிய காத்திருப்பு மண்டபம்',
    url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=80'
  },
  {
    id: 'g2',
    type: 'image',
    orientation: 'portrait',
    titleEn: 'Sacred Banyan & Native Tree Avenue',
    titleTa: 'பசுமை மரக்கன்றுகள் பராமரிப்பு',
    url: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'g3',
    type: 'video',
    orientation: 'landscape',
    titleEn: 'Village Grama Sabha & Trust Inauguration Walk-through',
    titleTa: 'கிராம சபை மற்றும் அறக்கட்டளை பணி காணொளி',
    poster: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=80',
    url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'
  },
  {
    id: 'g4',
    type: 'image',
    orientation: 'square',
    titleEn: 'Clean Water Tank & Solar Pump Setup',
    titleTa: 'குடிநீர் தொட்டி மற்றும் சூரிய மின் மோட்டார்',
    url: 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'g5',
    type: 'image',
    orientation: 'portrait',
    titleEn: 'Evening Solar Lighting & Paved Pathway',
    titleTa: 'மாலை நேர சூரிய ஒளி விளக்குகள்',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=700&q=80'
  }
];

const INITIAL_USERS = [
  {
    id: 'u-admin',
    name: 'Dr. Chellakumarasamy T S',
    age: 58,
    sex: 'Male',
    phone: '9655929498',
    email: 'admin@vinnagam.org',
    rationCard: '334890120001',
    role: 'Admin',
    designation: 'Patron & National Head Co-ordinator',
    approved: true,
    lat: '11.2758',
    lng: '77.5831',
    address: '33, Tank Street, T V Palayam, Perundurai - 638052',
    photo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
    familyMembers: [
      { id: 'fm-1', name: 'Smt. Kavitha Chellakumarasamy', relation: 'Spouse', age: 52, separateAccount: true, email: 'kavitha@vinnagam.org' }
    ]
  },
  {
    id: 'u-ob1',
    name: 'Thiru. S. Senthamil Selvan',
    age: 49,
    sex: 'Male',
    phone: '9842711002',
    email: 'president@vinnagam.org',
    rationCard: '334890120002',
    role: 'Village Level Office Bearer',
    designation: 'Village Trust President',
    approved: true,
    lat: '11.2762',
    lng: '77.5840',
    address: '14, North Street, T V Palayam',
    photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
    familyMembers: []
  },
  {
    id: 'u-ob2',
    name: 'Thiru. K. Murugesan',
    age: 45,
    sex: 'Male',
    phone: '9842711003',
    email: 'secretary@vinnagam.org',
    rationCard: '334890120003',
    role: 'Village Level Office Bearer',
    designation: 'Village Trust Secretary',
    approved: true,
    lat: '11.2749',
    lng: '77.5825',
    address: '8, West Street, T V Palayam',
    photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
    familyMembers: []
  },
  {
    id: 'u-gov1',
    name: 'Thiru. P. Karthikeyan',
    age: 41,
    sex: 'Male',
    phone: '9842711004',
    email: 'karthikeyan@vinnagam.org',
    rationCard: '334890120004',
    role: 'Government Connecting Volunteer',
    designation: 'Revenue & Panchayat Liaison (Elected)',
    approved: true,
    lat: '11.2770',
    lng: '77.5819',
    address: '22, School Street, T V Palayam',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    familyMembers: []
  },
  {
    id: 'u-ev1',
    name: 'Selvi. M. Divya Bharathi',
    age: 29,
    sex: 'Female',
    phone: '9842711005',
    email: 'divya@vinnagam.org',
    rationCard: '334890120005',
    role: 'Event Organising Team',
    designation: 'Media & Plantation Co-ordinator',
    approved: true,
    lat: '11.2751',
    lng: '77.5850',
    address: '5, Garden Avenue, T V Palayam',
    photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    familyMembers: []
  },
  {
    id: 'u-vol1',
    name: 'Thiru. V. Arunachalam',
    age: 34,
    sex: 'Male',
    phone: '9842711006',
    email: 'arun@vinnagam.org',
    rationCard: '334890120006',
    role: 'Volunteer',
    designation: 'Sanitation & Water Maintenance Lead',
    approved: true,
    lat: '11.2740',
    lng: '77.5835',
    address: '19, South Colony, T V Palayam',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    familyMembers: []
  }
];

const ROLES_HIERARCHY = [
  { role: 'Admin', quota: '1 (Patron & Head)', perms: 'Full access, approve all users, promote/demote any role, manage site & vault policies' },
  { role: 'Village Level Office Bearer', quota: 'Equal Admin Access', perms: 'Approve user registrations, promote/demote members, elect Govt Connecting Volunteers' },
  { role: 'Event Organising Team', quota: '5 Members', perms: 'Create & edit news posts, event sliders, gallery photos/videos, and obituary notices' },
  { role: 'Government Connecting Volunteer', quota: '3–5 Members (Elected)', perms: 'Elected by Admin & Office Bearers; handle Taluk, Panchayat, Survey & Revenue filings' },
  { role: 'Volunteer', quota: '10 Members', perms: 'On-ground maintenance, tree plantation, funeral assistance, and member support' },
  { role: 'Family Member', quota: '~500 Village Families', perms: 'Personal 20MB certificate vault, family sub-accounts, referral links, and team queries' }
];

const MAX_VAULT_BYTES = 20 * 1024 * 1024; // 20 MB

export default function VinnagamApp() {
  const [lang, setLang] = useState('ta');
  const t = TRANSLATIONS[lang];

  const [activeTab, setActiveTab] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // State Stores
  const [users, setUsers] = useState(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState(INITIAL_USERS[0]); // Default logged in as Admin for instant demo
  const [newsList, setNewsList] = useState(INITIAL_NEWS);
  const [newsIndex, setNewsIndex] = useState(0);
  const [obituaries, setObituaries] = useState(INITIAL_OBITUARIES);
  const [obitIndex, setObitIndex] = useState(0);
  const [gallery, setGallery] = useState(INITIAL_GALLERY);
  const [galleryFilter, setGalleryFilter] = useState('all');

  // Vault Files (per user id)
  const [vaultFiles, setVaultFiles] = useState({
    'u-admin': [
      { id: 'f1', name: 'Trust_Registration_Deed_Vinnagam.pdf', category: 'Trust Deed', size: 2450000, date: '2026-10-15' },
      { id: 'f2', name: 'TV_Palayam_FMB_Revenue_Sketch.pdf', category: 'Land Record', size: 3820000, date: '2026-11-01' }
    ]
  });

  // Modals & Notifications
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('register'); // 'register' | 'login'
  const [toast, setToast] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);

  // Registration Form
  const [regForm, setRegForm] = useState({
    name: '', age: '', sex: 'Male', phone: '', email: '',
    rationCard: '', lat: '11.2758', lng: '77.5831', address: '',
    photoPreview: '', acceptedTerms: false, referredBy: ''
  });
  const [regError, setRegError] = useState('');

  // Login Form
  const [loginIdentifier, setLoginIdentifier] = useState('9655929498');
  const [loginError, setLoginError] = useState('');

  // Family Member Add Form
  const [fmForm, setFmForm] = useState({ name: '', relation: 'Spouse', age: '', separateAccount: false, email: '' });

  // Query Form
  const [queryForm, setQueryForm] = useState({
    recipientTeam: 'Village Level Office Bearer',
    subject: '',
    message: ''
  });
  const [sentQueries, setSentQueries] = useState([
    {
      id: 'q-101',
      from: 'Thiru. V. Arunachalam (9842711006)',
      team: 'Government Connecting Volunteer',
      subject: 'North Gate Streetlight Connection',
      message: 'Requesting TANGEDCO meter inspection coordination for the new waiting shed.',
      cc: 'admin@vinnagam.org',
      date: '2026-11-24'
    }
  ]);

  // Post Obituary / News Modals
  const [showObitModal, setShowObitModal] = useState(false);
  const [obitForm, setObitForm] = useState({
    nameEn: '', nameTa: '', age: '', street: '', passedDate: '2026-11-27',
    tributeEn: '', tributeTa: '', photo: ''
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  // Auto-advance News Slider
  useEffect(() => {
    const timer = setInterval(() => {
      setNewsIndex((prev) => (prev + 1) % newsList.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [newsList.length]);

  // Split Obituaries: <= 30 days (Active Home Slider) vs > 30 days (Archived)
  const { activeObituaries, allSortedObituaries } = useMemo(() => {
    const sorted = [...obituaries].sort((a, b) => new Date(b.passedDate) - new Date(a.passedDate));
    const active = sorted
      .map((ob) => {
        const diffDays = Math.floor((TODAY - new Date(ob.passedDate)) / (1000 * 60 * 60 * 24));
        return { ...ob, daysElapsed: diffDays, daysLeft: Math.max(0, 30 - diffDays) };
      })
      .filter((ob) => ob.daysElapsed <= 30);
    return { activeObituaries: active, allSortedObituaries: sorted };
  }, [obituaries]);

  // Village Onboarding Count (Simulated base of 342 families + newly registered unique ration cards)
  const onboardedFamiliesCount = 342 + (users.length - INITIAL_USERS.length);
  const onboardingPercent = Math.min(100, Math.round((onboardedFamiliesCount / 500) * 100));

  // Role Permission Helpers
  const isAdminOrBearer = currentUser && (currentUser.role === 'Admin' || currentUser.role === 'Village Level Office Bearer');
  const canPostContent = currentUser && ['Admin', 'Village Level Office Bearer', 'Event Organising Team'].includes(currentUser.role);

  // Handlers
  const handleCopyReferral = () => {
    const code = currentUser ? currentUser.rationCard : 'TVP500';
    const link = `https://vinnagam.org/register?ref=${code}`;
    if (navigator.clipboard) navigator.clipboard.writeText(link).catch(() => {});
    setCopiedRef(true);
    showToast(`${t.copied} (${link})`);
    setTimeout(() => setCopiedRef(false), 3000);
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    setRegError('');
    if (!regForm.acceptedTerms) {
      setRegError(lang === 'ta' ? 'தயவுசெய்து விதிமுறைகளை ஏற்கவும்.' : 'Please accept the Terms & Conditions.');
      return;
    }
    const cleanRation = regForm.rationCard.trim().toUpperCase();
    if (!cleanRation) {
      setRegError(lang === 'ta' ? 'குடும்ப அட்டை எண் அவசியம்.' : 'Ration Card Number is required.');
      return;
    }
    const duplicate = users.find((u) => u.rationCard.toUpperCase() === cleanRation);
    if (duplicate) {
      setRegError(
        lang === 'ta'
          ? `இந்த குடும்ப அட்டை எண் (${cleanRation}) ஏற்கனவே ${duplicate.name} பெயரில் பதிவு செய்யப்பட்டுள்ளது. குடும்ப உறுப்பினரைச் சேர்க்க உள்நுழையவும்.`
          : `Ration Card (${cleanRation}) is already registered under ${duplicate.name}. Please log in to add family members under the same Ration Card.`
      );
      return;
    }

    const newUser = {
      id: `u-${Date.now()}`,
      name: regForm.name,
      age: Number(regForm.age),
      sex: regForm.sex,
      phone: regForm.phone.trim(),
      email: regForm.email.trim(),
      rationCard: cleanRation,
      role: 'Family Member',
      designation: 'Registered Village Family Head',
      approved: false, // Pending Admin / Office Bearer approval
      lat: regForm.lat,
      lng: regForm.lng,
      address: regForm.address || 'T V Palayam, Perundurai - 638052',
      photo: regForm.photoPreview || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
      familyMembers: []
    };

    setUsers([newUser, ...users]);
    setCurrentUser(newUser);
    setShowAuthModal(false);
    setActiveTab('vault');
    showToast(
      lang === 'ta'
        ? 'குடும்பப் பதிவு வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது! நிர்வாகி ஒப்புதலுக்காக காத்திருக்கிறது.'
        : 'Family Registration submitted! Pending Admin / Office Bearer approval.'
    );
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setLoginError('');
    const idClean = loginIdentifier.trim().toLowerCase();
    const found = users.find(
      (u) => u.phone.toLowerCase() === idClean || (u.email && u.email.toLowerCase() === idClean)
    );
    if (!found) {
      setLoginError(lang === 'ta' ? 'பயனர் கணக்கு கண்டறியப்படவில்லை.' : 'No account found with this phone or email.');
      return;
    }
    setCurrentUser(found);
    setShowAuthModal(false);
    showToast(`Welcome back, ${found.name} (${found.role})`);
  };

  const handleAddFamilyMember = (e) => {
    e.preventDefault();
    if (!currentUser) return;
    if (fmForm.separateAccount && !fmForm.email.trim()) {
      showToast('Email is required when creating a separate login account for effortless password setup.');
      return;
    }
    const newMember = {
      id: `fm-${Date.now()}`,
      name: fmForm.name,
      relation: fmForm.relation,
      age: Number(fmForm.age),
      separateAccount: fmForm.separateAccount,
      email: fmForm.email.trim()
    };
    const updatedUser = {
      ...currentUser,
      familyMembers: [...(currentUser.familyMembers || []), newMember]
    };
    setCurrentUser(updatedUser);
    setUsers(users.map((u) => (u.id === currentUser.id ? updatedUser : u)));
    setFmForm({ name: '', relation: 'Spouse', age: '', separateAccount: false, email: '' });
    showToast(
      fmForm.separateAccount
        ? `Added ${newMember.name} & dispatched password setup link to ${newMember.email}`
        : `Added ${newMember.name} under Ration Card ${currentUser.rationCard}`
    );
  };

  const handleVaultUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;
    const existing = vaultFiles[currentUser.id] || [];
    const usedBytes = existing.reduce((acc, f) => acc + f.size, 0);
    if (usedBytes + file.size > MAX_VAULT_BYTES) {
      showToast('20MB Storage Limit Exceeded! Please delete an older file first.');
      return;
    }
    const newDoc = {
      id: `doc-${Date.now()}`,
      name: file.name,
      category: 'Personal Certificate',
      size: file.size,
      date: new Date().toISOString().split('T')[0]
    };
    setVaultFiles({
      ...vaultFiles,
      [currentUser.id]: [newDoc, ...existing]
    });
    showToast(`Encrypted & uploaded "${file.name}" to your 20MB Family Vault.`);
  };

  const handleDeleteVaultFile = (docId) => {
    if (!currentUser) return;
    setVaultFiles({
      ...vaultFiles,
      [currentUser.id]: (vaultFiles[currentUser.id] || []).filter((f) => f.id !== docId)
    });
    showToast('Document removed from vault.');
  };

  const handleRoleChange = (targetUserId, newRole) => {
    setUsers(users.map((u) => (u.id === targetUserId ? { ...u, role: newRole } : u)));
    showToast(`Member role updated to ${newRole}`);
  };

  const handleApproveUser = (targetUserId) => {
    setUsers(users.map((u) => (u.id === targetUserId ? { ...u, approved: true } : u)));
    showToast('Family registration approved!');
  };

  const handleSendQuery = (e) => {
    e.preventDefault();
    const newQ = {
      id: `q-${Date.now()}`,
      from: currentUser ? `${currentUser.name} (${currentUser.phone})` : 'Village Resident',
      team: queryForm.recipientTeam,
      subject: queryForm.subject,
      message: queryForm.message,
      cc: 'admin@vinnagam.org',
      date: new Date().toISOString().split('T')[0]
    };
    setSentQueries([newQ, ...sentQueries]);
    setQueryForm({ ...queryForm, subject: '', message: '' });
    showToast(`Notification sent to ${newQ.team} & CC copy dispatched to admin@vinnagam.org`);
  };

  const handleAddObituary = (e) => {
    e.preventDefault();
    const newOb = {
      id: `ob-${Date.now()}`,
      nameEn: obitForm.nameEn,
      nameTa: obitForm.nameTa || obitForm.nameEn,
      age: Number(obitForm.age),
      street: obitForm.street || 'T V Palayam',
      passedDate: obitForm.passedDate,
      tributeEn: obitForm.tributeEn,
      tributeTa: obitForm.tributeTa || obitForm.tributeEn,
      photo: obitForm.photo || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&h=500&q=80'
    };
    setObituaries([newOb, ...obituaries]);
    setShowObitModal(false);
    setObitForm({ nameEn: '', nameTa: '', age: '', street: '', passedDate: '2026-11-27', tributeEn: '', tributeTa: '', photo: '' });
    showToast('Obituary published! Active on Home Slider for 30 days.');
  };

  const currentVaultDocs = currentUser ? vaultFiles[currentUser.id] || [] : [];
  const currentVaultUsed = currentVaultDocs.reduce((acc, f) => acc + f.size, 0);
  const vaultPercent = Math.min(100, Math.round((currentVaultUsed / MAX_VAULT_BYTES) * 100));

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9F5] text-slate-900">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0F4C3A] text-white px-5 py-3.5 rounded-xl shadow-2xl border border-[#D4AF37] flex items-center gap-3 max-w-md animate-bounce">
          <CheckCircle className="w-5 h-5 text-[#D4AF37] shrink-0" />
          <span className="text-sm font-medium">{toast}</span>
        </div>
      )}

      {/* TOP BAR: MOTTO & BILINGUAL SWITCHER */}
      <div className="bg-[#093326] text-amber-100 text-xs py-2 px-4 border-b border-[#D4AF37]/30">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <p className="font-medium tracking-wide truncate max-w-3xl">
            {t.motto}
          </p>
          <div className="flex items-center gap-3 ml-auto">
            <span className="hidden sm:inline text-emerald-200">Vinnagam.org</span>
            <button
              onClick={() => setLang(lang === 'ta' ? 'en' : 'ta')}
              className="flex items-center gap-1.5 bg-[#D4AF37] text-[#093326] font-bold px-3 py-1 rounded-full hover:bg-amber-300 transition cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              {lang === 'ta' ? 'English' : 'தமிழ்'}
            </button>
          </div>
        </div>
      </div>

      {/* MAIN HEADER */}
      <header className="bg-[#0F4C3A] text-white sticky top-0 z-40 shadow-lg border-b-2 border-[#D4AF37]">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          {/* Logo & Trust Identity */}
          <div
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-3.5 cursor-pointer group"
          >
            <div className="w-14 h-14 rounded-full bg-white p-1 border-2 border-[#D4AF37] shadow-md overflow-hidden shrink-0 flex items-center justify-center">
              <img
                src="./assets/logo.jpeg"
                alt="Vinnagam Logo"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
                className="w-full h-full object-contain rounded-full"
              />
              <div className="hidden w-full h-full items-center justify-center bg-[#0F4C3A] text-[#D4AF37] font-extrabold text-xl rounded-full">
                வி
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white group-hover:text-[#D4AF37] transition">
                  {t.brandTitle}
                </h1>
                <span className="text-[10px] uppercase tracking-widest bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/50 px-2 py-0.5 rounded-full font-semibold">
                  Reg. Trust
                </span>
              </div>
              <p className="text-xs sm:text-sm text-emerald-100 font-medium leading-snug">
                {t.brandSub}
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1">
            {[
              { id: 'home', label: t.navHome },
              { id: 'obituaries', label: t.navObituaries },
              { id: 'gallery', label: t.navGallery },
              { id: 'bearers', label: t.navBearers },
              { id: 'vault', label: t.navVault },
              { id: 'query', label: t.navQuery },
              { id: 'handover', label: t.navHandover }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-2 rounded-lg text-sm font-semibold transition ${
                  activeTab === item.id
                    ? 'bg-[#D4AF37] text-[#093326] shadow'
                    : 'text-emerald-50 hover:bg-white/10'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* User Auth / Profile Pill */}
          <div className="hidden md:flex items-center gap-2.5">
            {currentUser ? (
              <div className="flex items-center gap-2.5 bg-white/10 border border-white/20 px-3 py-1.5 rounded-full">
                <img
                  src={currentUser.photo}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-full object-cover border border-[#D4AF37]"
                />
                <div className="text-left leading-tight">
                  <div className="text-xs font-bold text-white truncate max-w-[130px]">{currentUser.name}</div>
                  <div className="text-[10px] text-[#D4AF37] font-semibold">{currentUser.role}</div>
                </div>
                <button
                  onClick={() => setCurrentUser(null)}
                  title={t.btnLogout}
                  className="p-1 text-emerald-200 hover:text-white"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => { setAuthMode('login'); setShowAuthModal(true); }}
                  className="px-3.5 py-2 rounded-lg text-sm font-semibold border border-white/30 hover:bg-white/10 transition"
                >
                  {t.btnLogin}
                </button>
                <button
                  onClick={() => { setAuthMode('register'); setShowAuthModal(true); }}
                  className="px-4 py-2 rounded-lg text-sm font-bold bg-[#D4AF37] text-[#093326] hover:bg-amber-300 transition shadow"
                >
                  {t.btnRegister}
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2 rounded-lg bg-white/10 text-white"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden bg-[#093326] px-4 pt-2 pb-4 space-y-1 border-t border-white/10">
            {[
              { id: 'home', label: t.navHome },
              { id: 'obituaries', label: t.navObituaries },
              { id: 'gallery', label: t.navGallery },
              { id: 'bearers', label: t.navBearers },
              { id: 'vault', label: t.navVault },
              { id: 'query', label: t.navQuery },
              { id: 'handover', label: t.navHandover }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold ${
                  activeTab === item.id ? 'bg-[#D4AF37] text-[#093326]' : 'text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 flex gap-2">
              <button
                onClick={() => { setAuthMode('register'); setShowAuthModal(true); setMobileMenuOpen(false); }}
                className="flex-1 py-2 rounded-lg bg-[#D4AF37] text-[#093326] font-bold text-sm"
              >
                {t.btnRegister}
              </button>
              <button
                onClick={() => { setAuthMode('login'); setShowAuthModal(true); setMobileMenuOpen(false); }}
                className="flex-1 py-2 rounded-lg border border-white/30 text-white font-semibold text-sm"
              >
                {t.btnLogin}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 space-y-10">
        {/* ==================== HOME TAB ==================== */}
        {activeTab === 'home' && (
          <>
            {/* HERO BANNER WITH TAGLINE & 500-FAMILY PROGRESS */}
            <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#0F4C3A] via-[#135E48] to-[#093326] text-white p-6 sm:p-10 shadow-xl border border-[#D4AF37]/40">
              <div className="grid lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-5">
                  <div className="inline-flex items-center gap-2 bg-[#D4AF37]/20 border border-[#D4AF37] text-[#D4AF37] px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold">
                    <Sparkles className="w-4 h-4" />
                    <span>"கண்ணியமான இறுதிப் பயணம் - ஒவ்வொருவருக்கும் உரிமை."</span>
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-extrabold leading-tight">
                    {t.tagline}
                  </h2>
                  <p className="text-emerald-100 text-sm sm:text-base leading-relaxed">
                    {t.visionStatement}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      onClick={() => { setAuthMode('register'); setShowAuthModal(true); }}
                      className="px-6 py-3 rounded-xl bg-[#D4AF37] text-[#093326] font-extrabold text-sm sm:text-base hover:bg-amber-300 transition shadow-lg flex items-center gap-2"
                    >
                      <UserPlus className="w-5 h-5" />
                      {t.btnRegister}
                    </button>
                    <button
                      onClick={handleCopyReferral}
                      className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/30 text-white font-semibold text-sm sm:text-base transition flex items-center gap-2"
                    >
                      <Share2 className="w-5 h-5 text-[#D4AF37]" />
                      {copiedRef ? t.copied : t.copyReferral}
                    </button>
                  </div>
                </div>

                {/* 500 VILLAGE FAMILIES ONBOARDING WIDGET */}
                <div className="lg:col-span-5 bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wider text-[#D4AF37] font-bold">
                      Community Goal • 500 Families
                    </span>
                    <span className="bg-emerald-500/20 text-emerald-200 text-xs font-bold px-2.5 py-1 rounded-full">
                      {onboardingPercent}% Onboarded
                    </span>
                  </div>
                  <h3 className="text-lg font-bold">{t.villageProgressTitle}</h3>
                  <p className="text-xs text-emerald-100">{t.villageProgressSub}</p>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-sm font-bold">
                      <span>{onboardedFamiliesCount} / 500</span>
                      <span className="text-[#D4AF37]">{t.familiesRegistered}</span>
                    </div>
                    <div className="w-full h-3.5 bg-black/30 rounded-full overflow-hidden p-0.5">
                      <div
                        className="h-full bg-gradient-to-r from-[#D4AF37] to-amber-300 rounded-full transition-all duration-700"
                        style={{ width: `${onboardingPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/15 flex items-center justify-between text-xs text-emerald-100">
                    <span className="flex items-center gap-1.5">
                      <Lock className="w-4 h-4 text-[#D4AF37]" /> Free 20MB Family Certificate Vault
                    </span>
                    <button
                      onClick={() => setActiveTab('vault')}
                      className="text-[#D4AF37] font-bold underline"
                    >
                      Open Vault →
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* NEWS & EVENT UPDATES SLIDER */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F4C3A] flex items-center gap-2.5">
                  <Calendar className="w-6 h-6 text-[#D4AF37]" />
                  {t.newsSliderTitle}
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setNewsIndex((prev) => (prev - 1 + newsList.length) % newsList.length)}
                    className="p-2 rounded-full bg-white border border-slate-200 hover:bg-slate-100"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setNewsIndex((prev) => (prev + 1) % newsList.length)}
                    className="p-2 rounded-full bg-white border border-slate-200 hover:bg-slate-100"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {newsList[newsIndex] && (
                <div className="bg-white rounded-2xl overflow-hidden shadow-md border border-slate-200 grid md:grid-cols-12">
                  <div className="md:col-span-6 h-64 md:h-80 relative">
                    <img
                      src={newsList[newsIndex].image}
                      alt={newsList[newsIndex].titleEn}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-4 left-4 bg-[#0F4C3A] text-[#D4AF37] text-xs font-bold px-3 py-1 rounded-full">
                      {lang === 'ta' ? newsList[newsIndex].tagTa : newsList[newsIndex].tagEn}
                    </span>
                  </div>
                  <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
                    <div className="space-y-3">
                      <span className="text-xs font-semibold text-slate-500">{newsList[newsIndex].date}</span>
                      <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                        {lang === 'ta' ? newsList[newsIndex].titleTa : newsList[newsIndex].titleEn}
                      </h3>
                      <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                        {lang === 'ta' ? newsList[newsIndex].descTa : newsList[newsIndex].descEn}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 pt-6">
                      {newsList.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => setNewsIndex(idx)}
                          className={`h-2.5 rounded-full transition-all ${
                            idx === newsIndex ? 'w-8 bg-[#0F4C3A]' : 'w-2.5 bg-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* 30-DAY FIXED IMAGE SIZE OBITUARY SLIDER */}
            <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-md border border-slate-200 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F4C3A] flex items-center gap-2">
                    <Heart className="w-6 h-6 text-rose-700" />
                    {t.obituarySliderTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">{t.obituarySliderNote}</p>
                </div>
                <div className="flex items-center gap-2">
                  {canPostContent && (
                    <button
                      onClick={() => setShowObitModal(true)}
                      className="px-4 py-2 rounded-xl bg-[#0F4C3A] text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 hover:bg-[#093326]"
                    >
                      <Plus className="w-4 h-4" /> Post Obituary
                    </button>
                  )}
                  <button
                    onClick={() => setActiveTab('obituaries')}
                    className="px-4 py-2 rounded-xl border border-[#0F4C3A] text-[#0F4C3A] text-xs sm:text-sm font-bold hover:bg-emerald-50"
                  >
                    {t.viewAllObituaries}
                  </button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeObituaries.map((ob) => (
                  <div
                    key={ob.id}
                    className="rounded-2xl border border-slate-200 bg-[#F8F9F5] p-4 flex flex-col items-center text-center shadow-sm hover:shadow-md transition"
                  >
                    {/* STRICT FIXED ASPECT RATIO FRAME (200x200) */}
                    <div className="w-44 h-44 rounded-2xl overflow-hidden border-4 border-[#D4AF37] shadow-md mb-4 shrink-0 bg-slate-200">
                      <img
                        src={ob.photo}
                        alt={ob.nameEn}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                    <span className="text-[11px] font-bold bg-amber-100 text-amber-900 px-3 py-0.5 rounded-full mb-2">
                      {ob.passedDate} • {ob.daysLeft} {t.daysRemaining}
                    </span>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      {lang === 'ta' ? ob.nameTa : ob.nameEn}
                    </h3>
                    <p className="text-xs font-semibold text-slate-500 mb-2">
                      Age {ob.age} • {ob.street}
                    </p>
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {lang === 'ta' ? ob.tributeTa : ob.tributeEn}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* VISION & 3 MISSION PILLARS */}
            <section className="space-y-6">
              <div className="bg-amber-50/80 border-l-4 border-[#D4AF37] rounded-2xl p-6 sm:p-8 shadow-sm">
                <h2 className="text-lg font-extrabold text-[#0F4C3A] uppercase tracking-wider mb-3">
                  {t.visionTitle}
                </h2>
                <blockquote className="text-base sm:text-lg font-semibold text-slate-800 italic leading-relaxed">
                  {t.visionQuote}
                </blockquote>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F4C3A] mb-4">{t.missionTitle}</h2>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                    <div className="w-12 h-12 rounded-xl bg-emerald-100 text-[#0F4C3A] flex items-center justify-center">
                      <Wrench className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-extrabold text-[#0F4C3A]">{t.m1Title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{t.m1Desc}</p>
                  </div>
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                    <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                      <Shield className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-extrabold text-[#0F4C3A]">{t.m2Title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{t.m2Desc}</p>
                  </div>
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                    <div className="w-12 h-12 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center">
                      <Trees className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-extrabold text-[#0F4C3A]">{t.m3Title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{t.m3Desc}</p>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* ==================== OBITUARY ARCHIVE TAB (DATE-WISE SORTED) ==================== */}
        {activeTab === 'obituaries' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200">
              <div>
                <h2 className="text-2xl font-extrabold text-[#0F4C3A]">{t.navObituaries} — Date-Wise Memorial Archive</h2>
                <p className="text-sm text-slate-600">
                  Obituaries remain on the Home Slider for 30 days and are preserved here chronologically.
                </p>
              </div>
              {canPostContent && (
                <button
                  onClick={() => setShowObitModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#0F4C3A] text-white font-bold text-sm flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Add Obituary Notice
                </button>
              )}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {allSortedObituaries.map((ob) => {
                const diffDays = Math.floor((TODAY - new Date(ob.passedDate)) / (1000 * 60 * 60 * 24));
                const isActiveHome = diffDays <= 30;
                return (
                  <div
                    key={ob.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col items-center text-center shadow-sm"
                  >
                    <div className="w-44 h-44 rounded-2xl overflow-hidden border-4 border-slate-300 mb-4 shrink-0">
                      <img src={ob.photo} alt={ob.nameEn} className="w-full h-full object-cover" />
                    </div>
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full mb-2 ${
                        isActiveHome ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {ob.passedDate} • {isActiveHome ? `Active on Home (${30 - diffDays}d left)` : t.archivedLabel}
                    </span>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      {lang === 'ta' ? ob.nameTa : ob.nameEn}
                    </h3>
                    <p className="text-xs text-slate-500 mb-2">Age {ob.age} • {ob.street}</p>
                    <p className="text-sm text-slate-600">{lang === 'ta' ? ob.tributeTa : ob.tributeEn}</p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ==================== ADAPTIVE GALLERY TAB ==================== */}
        {activeTab === 'gallery' && (
          <section className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold text-[#0F4C3A]">{t.galleryTitle}</h2>
                <p className="text-sm text-slate-600">{t.gallerySub}</p>
              </div>
              <div className="flex gap-2">
                {[
                  { id: 'all', label: t.filterAll },
                  { id: 'image', label: t.filterPhotos },
                  { id: 'video', label: t.filterVideos }
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setGalleryFilter(f.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition ${
                      galleryFilter === f.id ? 'bg-[#0F4C3A] text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Responsive Masonry Columns handling mixed Portrait, Landscape & Video cleanly */}
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
              {gallery
                .filter((item) => galleryFilter === 'all' || item.type === galleryFilter)
                .map((item) => (
                  <div
                    key={item.id}
                    className="break-inside-avoid bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition"
                  >
                    {item.type === 'image' ? (
                      <img
                        src={item.url}
                        alt={item.titleEn}
                        className="w-full h-auto object-contain bg-slate-100"
                      />
                    ) : (
                      <video
                        controls
                        poster={item.poster}
                        className="w-full h-auto bg-black"
                      >
                        <source src={item.url} type="video/mp4" />
                      </video>
                    )}
                    <div className="p-4 flex items-center justify-between gap-2">
                      <p className="font-bold text-sm text-slate-800">
                        {lang === 'ta' ? item.titleTa : item.titleEn}
                      </p>
                      <span className="text-[11px] uppercase font-bold px-2.5 py-0.5 rounded bg-emerald-50 text-[#0F4C3A] shrink-0">
                        {item.type}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* ==================== OFFICE BEARERS & ROLE HIERARCHY TAB ==================== */}
        {activeTab === 'bearers' && (
          <section className="space-y-8">
            <div className="bg-white p-6 rounded-2xl border border-slate-200">
              <h2 className="text-2xl font-extrabold text-[#0F4C3A]">{t.bearersTitle}</h2>
              <p className="text-sm text-slate-600 mt-1">{t.bearersSub}</p>

              {/* 5-Tier Governance Matrix */}
              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#0F4C3A] text-white">
                      <th className="p-3 rounded-tl-xl">User Level Role</th>
                      <th className="p-3">Allocation / Election</th>
                      <th className="p-3 rounded-tr-xl">Governance Permissions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {ROLES_HIERARCHY.map((r, i) => (
                      <tr key={i} className="hover:bg-slate-50">
                        <td className="p-3 font-bold text-[#0F4C3A]">{r.role}</td>
                        <td className="p-3 font-semibold text-slate-700">{r.quota}</td>
                        <td className="p-3 text-slate-600">{r.perms}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Active Directory of Office Bearers, Elected Liaisons & Volunteers */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {users.map((u) => (
                <div key={u.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={u.photo}
                      alt={u.name}
                      className="w-16 h-16 rounded-full object-cover border-2 border-[#D4AF37]"
                    />
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider bg-emerald-100 text-[#0F4C3A] px-2.5 py-0.5 rounded-full">
                        {u.role}
                      </span>
                      <h3 className="text-base font-extrabold text-slate-900 mt-1">{u.name}</h3>
                      <p className="text-xs text-slate-500">{u.designation}</p>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 space-y-1 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-[#0F4C3A]" /> {u.phone}
                    </div>
                    {u.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-[#0F4C3A]" /> {u.email}
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#0F4C3A]" /> {u.address}
                    </div>
                  </div>

                  {/* Admin / Village Level Office Bearer Controls */}
                  {isAdminOrBearer && (
                    <div className="pt-3 border-t border-slate-100 space-y-2">
                      {!u.approved && (
                        <button
                          onClick={() => handleApproveUser(u.id)}
                          className="w-full py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                        >
                          Approve Registration Request
                        </button>
                      )}
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-[11px] font-bold text-slate-500">Promote / Role:</label>
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          className="text-xs border border-slate-300 rounded-lg px-2 py-1 bg-slate-50 font-semibold"
                        >
                          <option value="Admin">Admin</option>
                          <option value="Village Level Office Bearer">Village Level Office Bearer</option>
                          <option value="Event Organising Team">Event Organising Team</option>
                          <option value="Government Connecting Volunteer">Government Connecting Volunteer</option>
                          <option value="Volunteer">Volunteer</option>
                          <option value="Family Member">Family Member</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ==================== FAMILY PROFILE & 20MB CERTIFICATE VAULT TAB ==================== */}
        {activeTab === 'vault' && (
          <section className="space-y-8">
            {!currentUser ? (
              <div className="bg-white p-10 rounded-3xl border border-slate-200 text-center space-y-4">
                <Lock className="w-12 h-12 text-[#0F4C3A] mx-auto" />
                <h2 className="text-2xl font-extrabold">Login Required to Access Family Profile & 20MB Vault</h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Every onboarded Thiruvengadampalayam family receives 20MB of encrypted certificate storage and sub-account management.
                </p>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => { setAuthMode('login'); setShowAuthModal(true); }}
                    className="px-6 py-2.5 rounded-xl bg-[#0F4C3A] text-white font-bold"
                  >
                    {t.btnLogin}
                  </button>
                  <button
                    onClick={() => { setAuthMode('register'); setShowAuthModal(true); }}
                    className="px-6 py-2.5 rounded-xl bg-[#D4AF37] text-[#093326] font-bold"
                  >
                    {t.btnRegister}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid lg:grid-cols-12 gap-8">
                {/* Left Column: Family Profile & Add Family Member */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={currentUser.photo}
                        alt={currentUser.name}
                        className="w-16 h-16 rounded-full object-cover border-2 border-[#D4AF37]"
                      />
                      <div>
                        <h3 className="text-lg font-extrabold text-slate-900">{currentUser.name}</h3>
                        <p className="text-xs font-bold text-[#0F4C3A]">{currentUser.role}</p>
                        <p className="text-xs text-slate-500">Ration Card: {currentUser.rationCard}</p>
                      </div>
                    </div>
                    <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl space-y-1">
                      <div><strong>Mobile:</strong> {currentUser.phone}</div>
                      <div><strong>Email:</strong> {currentUser.email || 'Not set'}</div>
                      <div><strong>GPS Pin:</strong> {currentUser.lat}, {currentUser.lng}</div>
                      <div><strong>Address:</strong> {currentUser.address}</div>
                    </div>
                    <button
                      onClick={handleCopyReferral}
                      className="w-full py-2.5 rounded-xl bg-emerald-50 text-[#0F4C3A] border border-emerald-200 font-bold text-xs flex items-center justify-center gap-2 hover:bg-emerald-100"
                    >
                      <Share2 className="w-4 h-4" /> {t.copyReferral} (Ref: {currentUser.rationCard})
                    </button>
                  </div>

                  {/* Add Family Member Under Same Ration Card */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                    <h3 className="text-base font-extrabold text-[#0F4C3A]">
                      Add Family Member (Ration Card: {currentUser.rationCard})
                    </h3>
                    <form onSubmit={handleAddFamilyMember} className="space-y-3 text-sm">
                      <input
                        type="text"
                        required
                        placeholder="Member Full Name"
                        value={fmForm.name}
                        onChange={(e) => setFmForm({ ...fmForm, name: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={fmForm.relation}
                          onChange={(e) => setFmForm({ ...fmForm, relation: e.target.value })}
                          className="px-3 py-2 rounded-xl border border-slate-300"
                        >
                          <option>Spouse</option>
                          <option>Son</option>
                          <option>Daughter</option>
                          <option>Father</option>
                          <option>Mother</option>
                        </select>
                        <input
                          type="number"
                          required
                          placeholder="Age"
                          value={fmForm.age}
                          onChange={(e) => setFmForm({ ...fmForm, age: e.target.value })}
                          className="px-3 py-2 rounded-xl border border-slate-300"
                        />
                      </div>

                      <label className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={fmForm.separateAccount}
                          onChange={(e) => setFmForm({ ...fmForm, separateAccount: e.target.checked })}
                          className="mt-1"
                        />
                        <span className="text-xs text-slate-700">
                          <strong>Create Separate Login Account</strong> for this family member (Email required for effortless password setup)
                        </span>
                      </label>

                      {fmForm.separateAccount && (
                        <input
                          type="email"
                          required
                          placeholder="Member Email Address (Required for Password Setup)"
                          value={fmForm.email}
                          onChange={(e) => setFmForm({ ...fmForm, email: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                        />
                      )}

                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-xl bg-[#0F4C3A] text-white font-bold hover:bg-[#093326]"
                      >
                        + Add Family Member
                      </button>
                    </form>

                    {(currentUser.familyMembers || []).length > 0 && (
                      <div className="pt-3 border-t border-slate-100 space-y-2">
                        <p className="text-xs font-bold text-slate-500">Linked Household Members:</p>
                        {currentUser.familyMembers.map((m) => (
                          <div key={m.id} className="p-2.5 rounded-xl bg-slate-50 flex items-center justify-between text-xs">
                            <div>
                              <span className="font-bold text-slate-800">{m.name}</span> ({m.relation}, {m.age}y)
                              {m.separateAccount && (
                                <div className="text-[11px] text-emerald-700 font-semibold">
                                  Login Enabled: {m.email}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column: 20MB Secure Certificate & Media Vault */}
                <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-extrabold text-[#0F4C3A] flex items-center gap-2">
                        <Lock className="w-5 h-5 text-[#D4AF37]" />
                        {t.vaultTitle}
                      </h2>
                      <p className="text-xs text-slate-500 mt-1">{t.vaultSub}</p>
                    </div>
                    <label className="px-4 py-2.5 rounded-xl bg-[#D4AF37] text-[#093326] font-extrabold text-xs sm:text-sm cursor-pointer hover:bg-amber-300 flex items-center gap-2 shadow">
                      <Upload className="w-4 h-4" /> Upload Certificate / Media
                      <input type="file" onChange={handleVaultUpload} className="hidden" />
                    </label>
                  </div>

                  {/* 20MB Quota Bar */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span>Storage Used: {(currentVaultUsed / (1024 * 1024)).toFixed(2)} MB / 20.00 MB</span>
                      <span className="text-[#0F4C3A]">{vaultPercent}% Full</span>
                    </div>
                    <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0F4C3A] rounded-full transition-all"
                        style={{ width: `${vaultPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Stored Documents List */}
                  <div className="space-y-3">
                    {currentVaultDocs.length === 0 ? (
                      <p className="text-sm text-slate-500 text-center py-8">
                        No documents uploaded yet. Store Birth, Death, Community, Patta, or Education certificates securely.
                      </p>
                    ) : (
                      currentVaultDocs.map((doc) => (
                        <div
                          key={doc.id}
                          className="p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-3 hover:bg-slate-50"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <FileText className="w-8 h-8 text-[#0F4C3A] shrink-0" />
                            <div className="min-w-0">
                              <p className="font-bold text-sm text-slate-900 truncate">{doc.name}</p>
                              <p className="text-xs text-slate-500">
                                {doc.category} • {(doc.size / (1024 * 1024)).toFixed(2)} MB • Uploaded {doc.date}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => handleDeleteVaultFile(doc.id)}
                            className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                            title="Delete file"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ==================== WRITE TO TEAM / QUERY ROUTER TAB ==================== */}
        {activeTab === 'query' && (
          <section className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-5">
              <div>
                <h2 className="text-xl font-extrabold text-[#0F4C3A]">{t.queryTitle}</h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">{t.querySub}</p>
              </div>

              <form onSubmit={handleSendQuery} className="space-y-4 text-sm">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Write To (Select Team)</label>
                  <select
                    value={queryForm.recipientTeam}
                    onChange={(e) => setQueryForm({ ...queryForm, recipientTeam: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                  >
                    <option value="Admin">Admin (Patron & National Head Co-ordinator)</option>
                    <option value="Village Level Office Bearer">Village Level Office Bearers</option>
                    <option value="Event Organising Team">Event Organising Team (5 Members)</option>
                    <option value="Government Connecting Volunteer">Government Connecting Volunteers (Elected)</option>
                    <option value="Volunteers Team">Volunteers Team (10 Members)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Crematorium Water Supply / Certificate Help / Land Query"
                    value={queryForm.subject}
                    onChange={(e) => setQueryForm({ ...queryForm, subject: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Message</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Write your query or request in Tamil or English..."
                    value={queryForm.message}
                    onChange={(e) => setQueryForm({ ...queryForm, message: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                  <strong>Auto-Audit Routing:</strong> Sends instant in-app notification to <strong>{queryForm.recipientTeam}</strong> + automatic email copy to <strong>admin@vinnagam.org</strong>.
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#0F4C3A] text-white font-bold flex items-center justify-center gap-2 hover:bg-[#093326]"
                >
                  <Send className="w-4 h-4" /> Send Query & Dispatch Copy
                </button>
              </form>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <h3 className="text-lg font-extrabold text-[#0F4C3A]">Dispatched Notifications Log</h3>
              {sentQueries.map((q) => (
                <div key={q.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">
                      To: {q.team}
                    </span>
                    <span className="text-slate-400">{q.date}</span>
                  </div>
                  <h4 className="font-extrabold text-slate-900">{q.subject}</h4>
                  <p className="text-sm text-slate-600">{q.message}</p>
                  <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-100 flex justify-between">
                    <span>From: {q.from}</span>
                    <span>CC: {q.cc}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ==================== DEVELOPER HANDOVER DOC TAB ==================== */}
        {activeTab === 'handover' && (
          <section className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="border-b border-slate-200 pb-4">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F4C3A] bg-emerald-100 px-3 py-1 rounded-full">
                Technical Architecture & Deployment Blueprint
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
                Vinnagam.org — Developer Handover & Mobile App Readiness Guide
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-6 text-sm">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <h3 className="font-extrabold text-[#0F4C3A] text-base">1. Recommended Production Stack</h3>
                <ul className="list-disc pl-5 space-y-1 text-slate-700">
                  <li><strong>Frontend Web:</strong> React + Vite + Tailwind CSS (PWA enabled)</li>
                  <li><strong>Future Mobile Apps:</strong> CapacitorJS wrapper or React Native / Flutter consuming identical REST JSON APIs</li>
                  <li><strong>Backend API:</strong> Node.js (Express/NestJS) or PHP 8.2+ REST API with JWT Auth</li>
                  <li><strong>Database:</strong> PostgreSQL 15+ (or MySQL 8 on Hostinger Shared) with UNIQUE constraint on <code>ration_card_number</code></li>
                  <li><strong>20MB Vault Storage:</strong> Private S3-compatible bucket / encrypted server directory with pre-signed URLs</li>
                </ul>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <h3 className="font-extrabold text-[#0F4C3A] text-base">2. Core Database Schema</h3>
                <ul className="list-disc pl-5 space-y-1 text-slate-700">
                  <li><code>families</code>: id, ration_card_number (UNIQUE), address, lat, lng, referral_code, approved</li>
                  <li><code>users</code>: id, family_id, name, age, sex, phone (UNIQUE), email, role, password_hash</li>
                  <li><code>vault_documents</code>: id, user_id, file_name, mime_type, size_bytes (SUM &lt;= 20971520), storage_key</li>
                  <li><code>obituaries</code>: id, name_en, name_ta, age, passed_date, photo_url (Auto-filter &lt;=30 days for Home)</li>
                  <li><code>queries</code>: id, sender_id, target_team, subject, body, cc_email ('admin@vinnagam.org')</li>
                </ul>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-sm space-y-2">
              <h3 className="font-extrabold text-[#0F4C3A] text-base">3. Hostinger Deployment Steps</h3>
              <ol className="list-decimal pl-5 space-y-1 text-slate-700">
                <li>Run <code>npm install && npm run build</code> inside the project root to generate the <code>dist/</code> folder.</li>
                <li>Upload contents of <code>dist/</code> (including <code>.htaccess</code> and <code>assets/logo.jpeg</code>) into Hostinger <code>public_html/</code>.</li>
                <li>Import <code>backend/sql/vinnagam_schema.sql</code> in Hostinger phpMyAdmin / PostgreSQL and configure SMTP for <code>admin@vinnagam.org</code>.</li>
              </ol>
            </div>
          </section>
        )}
      </main>

      {/* FOOTER WITH ADMINISTRATION OFFICE DETAILS */}
      <footer className="bg-[#093326] text-emerald-100 border-t-4 border-[#D4AF37] mt-12">
        <div className="max-w-7xl mx-auto px-4 py-10 grid md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <h3 className="text-lg font-extrabold text-white">{t.brandTitle}</h3>
            <p className="text-xs text-emerald-200 leading-relaxed">{t.brandSub}</p>
            <p className="text-xs text-[#D4AF37] font-semibold">"{t.tagline}"</p>
          </div>

          <div className="space-y-2 text-xs">
            <h4 className="text-sm font-extrabold text-[#D4AF37] uppercase tracking-wider">
              {t.adminAddrTitle}
            </h4>
            <p className="font-bold text-white">VINNAGAM</p>
            <p>Dr. Chellakumarasamy T S</p>
            <p>Patron & National Head Co-ordinator</p>
            <p>33, Tank Street, T V Palayam,</p>
            <p>PERUNDURAI - 638052, Erode District, Tamil Nadu.</p>
            <p className="pt-1 font-bold text-white flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#D4AF37]" /> Mob: 9655929498
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <h4 className="text-sm font-extrabold text-[#D4AF37] uppercase tracking-wider">Quick Links</h4>
            <div className="flex flex-col space-y-1.5">
              <button onClick={() => setActiveTab('home')} className="text-left hover:text-white">• {t.navHome}</button>
              <button onClick={() => setActiveTab('obituaries')} className="text-left hover:text-white">• {t.navObituaries}</button>
              <button onClick={() => setActiveTab('bearers')} className="text-left hover:text-white">• {t.navBearers}</button>
              <button onClick={() => setActiveTab('vault')} className="text-left hover:text-white">• {t.navVault}</button>
              <button onClick={() => setActiveTab('handover')} className="text-left hover:text-white">• {t.navHandover}</button>
            </div>
          </div>
        </div>
        <div className="bg-black/30 py-3 px-4 text-center text-xs text-emerald-300">
          © {new Date().getFullYear()} Vinnagam — Thiruvengadampalayam Sudukadu Meetpu Arakattalai (Vinnagam.org). All Rights Reserved.
        </div>
      </footer>

      {/* AUTH MODAL (REGISTER & LOGIN) */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex gap-2">
                <button
                  onClick={() => setAuthMode('register')}
                  className={`px-4 py-1.5 rounded-full text-sm font-bold ${
                    authMode === 'register' ? 'bg-[#0F4C3A] text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {t.btnRegister}
                </button>
                <button
                  onClick={() => setAuthMode('login')}
                  className={`px-4 py-1.5 rounded-full text-sm font-bold ${
                    authMode === 'login' ? 'bg-[#0F4C3A] text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {t.btnLogin}
                </button>
              </div>
              <button onClick={() => setShowAuthModal(false)} className="p-1.5 rounded-full hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            {authMode === 'register' ? (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-sm">
                <p className="text-xs bg-amber-50 border border-amber-200 text-amber-900 p-2.5 rounded-xl font-medium">
                  {t.rationUniqueNote}
                </p>
                {regError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                    {regError}
                  </div>
                )}
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Full Name *"
                    value={regForm.name}
                    onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      required
                      placeholder="Age *"
                      value={regForm.age}
                      onChange={(e) => setRegForm({ ...regForm, age: e.target.value })}
                      className="px-3 py-2.5 rounded-xl border border-slate-300"
                    />
                    <select
                      value={regForm.sex}
                      onChange={(e) => setRegForm({ ...regForm, sex: e.target.value })}
                      className="px-3 py-2.5 rounded-xl border border-slate-300"
                    >
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    type="tel"
                    required
                    placeholder="WhatsApp Mobile Number *"
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                  <input
                    type="email"
                    placeholder="Email (Optional)"
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Unique Family Ration Card No *"
                    value={regForm.rationCard}
                    onChange={(e) => setRegForm({ ...regForm, rationCard: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 uppercase"
                  />
                  <input
                    type="text"
                    placeholder="Referral Code (Optional)"
                    value={regForm.referredBy}
                    onChange={(e) => setRegForm({ ...regForm, referredBy: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                {/* Location Marker with Map Coordinates */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#0F4C3A]">
                    <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> Household Location Map Marker</span>
                    <button
                      type="button"
                      onClick={() => setRegForm({ ...regForm, lat: '11.2758', lng: '77.5831', address: 'T V Palayam, Perundurai - 638052' })}
                      className="underline"
                    >
                      Pin T V Palayam Center
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Latitude"
                      value={regForm.lat}
                      onChange={(e) => setRegForm({ ...regForm, lat: e.target.value })}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Longitude"
                      value={regForm.lng}
                      onChange={(e) => setRegForm({ ...regForm, lng: e.target.value })}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Door No, Street Name, T V Palayam *"
                    value={regForm.address}
                    onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>

                <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={regForm.acceptedTerms}
                    onChange={(e) => setRegForm({ ...regForm, acceptedTerms: e.target.checked })}
                    className="mt-0.5"
                  />
                  <span>{t.termsLabel}</span>
                </label>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#0F4C3A] text-white font-bold hover:bg-[#093326]"
                >
                  Complete Family Onboarding
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="space-y-4 text-sm">
                <p className="text-xs text-slate-500">
                  Log in using your registered Mobile Number or Email (Default Admin: <strong>9655929498</strong> or <strong>admin@vinnagam.org</strong>).
                </p>
                {loginError && (
                  <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold">{loginError}</div>
                )}
                <input
                  type="text"
                  required
                  placeholder="Phone Number or Email"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#0F4C3A] text-white font-bold hover:bg-[#093326]"
                >
                  {t.btnLogin}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* POST OBITUARY MODAL */}
      {showObitModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-extrabold text-[#0F4C3A]">Post Obituary Notice (30-Day Home Slider)</h3>
              <button onClick={() => setShowObitModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddObituary} className="space-y-3 text-sm">
              <input
                type="text"
                required
                placeholder="Name in English (e.g., Late Thiru. K. Subramanian)"
                value={obitForm.nameEn}
                onChange={(e) => setObitForm({ ...obitForm, nameEn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
              />
              <input
                type="text"
                placeholder="தமிழில் பெயர் (எ.கா., அமரர் திரு. க. சுப்பிரமணியன்)"
                value={obitForm.nameTa}
                onChange={(e) => setObitForm({ ...obitForm, nameTa: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  required
                  placeholder="Age"
                  value={obitForm.age}
                  onChange={(e) => setObitForm({ ...obitForm, age: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-slate-300"
                />
                <input
                  type="date"
                  required
                  value={obitForm.passedDate}
                  onChange={(e) => setObitForm({ ...obitForm, passedDate: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <input
                type="text"
                placeholder="Street / Address in T V Palayam"
                value={obitForm.street}
                onChange={(e) => setObitForm({ ...obitForm, street: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
              />
              <textarea
                rows={3}
                required
                placeholder="Memorial Tribute Message"
                value={obitForm.tributeEn}
                onChange={(e) => setObitForm({ ...obitForm, tributeEn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
              />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#0F4C3A] text-white font-bold">
                Publish Obituary
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
