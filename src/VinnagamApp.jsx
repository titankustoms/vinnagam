import React, { useState, useEffect, useMemo, useRef } from 'react';
import HouseholdMap from './HouseholdMap';
import { ContentEditor, PasswordField, Terms } from './PortalForms';
import { request, PHOTO_TYPES, VIDEO_TYPES, villageDate } from './portal';
import {
  Globe, Trees, Wrench, Users, Heart, Calendar,
  FileText, Upload, Trash2, CheckCircle, MapPin,
  Mail, Share2, UserPlus, LogIn, LogOut, Send, ChevronLeft, ChevronRight,
  Shield, Lock, Menu, X, Building2, Sparkles, Plus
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
    visionQuote: '"Even death must happen with dignity. Every soul’s final journey — irrespective of caste, religion, or wealth — must conclude in a clean, safe, and respectful sanctuary. Not just Thiruvengadampalayam, every village in Tamil Nadu must transform its crematorium from a place of fear into a sacred, well-maintained place of peace."',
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
    bearersSub: 'Structured leadership ensuring transparency, village participation, and government coordination',
    queryTitle: 'Write to Office Bearers & Volunteers',
    querySub: 'Choose a team to send a message in the portal.',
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
    querySub: 'தேர்ந்தெடுத்த குழுவிற்கு இணையதளத்தில் செய்தி அனுப்பலாம்.',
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

const ROLES_HIERARCHY = [
  { role: 'Admin', quota: '1 (Patron & Head)', perms: 'Approve households, assign roles, publish content and manage team messages' },
  { role: 'Village Level Office Bearer', quota: 'Equal Admin Access', perms: 'Approve user registrations, promote/demote members, elect Govt Connecting Volunteers' },
  { role: 'Event Organising Team', quota: '5 Members', perms: 'Create & edit news posts, event sliders, gallery photos/videos, and obituary notices' },
  { role: 'Government Connecting Volunteer', quota: '3–5 Members (Elected)', perms: 'Elected by Admin & Office Bearers; handle Taluk, Panchayat, Survey & Revenue filings' },
  { role: 'Volunteer', quota: '10 Members', perms: 'On-ground maintenance, tree plantation, funeral assistance, and member support' },
  { role: 'Family Member', quota: '~500 Village Families', perms: 'Personal 20MB certificate vault, family sub-accounts, referral links, and team queries' }
];

const SHOW_SAMPLE_CONTENT = import.meta.env.VITE_SHOW_SAMPLE_CONTENT === 'true';
const MAX_VAULT_BYTES = 20 * 1024 * 1024;
const ROLES = ROLES_HIERARCHY.map(({ role }) => role);
const formField = 'mt-1 block w-full px-3 py-2 rounded-xl border border-slate-300';
const formButton = 'w-full py-3 rounded-xl bg-[#0F4C3A] text-white font-bold hover:bg-[#093326] disabled:opacity-60';
const NEW_MEMBER = { name: '', relation: 'Spouse', age: '', sex: 'Male', separateAccount: false, email: '', phone: '', permission: false };
const INITIAL_LINK = new URL(window.location.href);
const LINK_PARAMS = new URLSearchParams(INITIAL_LINK.hash.slice(1));
const INVITE_TOKEN = LINK_PARAMS.get('setup');
const RESET_TOKEN = LINK_PARAMS.get('reset');
const VERIFY_TOKEN = LINK_PARAMS.get('verify');
const REFERRAL = LINK_PARAMS.get('ref') || INITIAL_LINK.searchParams.get('ref') || '';
const daysSince = (date) => Math.floor((Date.parse(villageDate()) - Date.parse(date)) / 86400000);

export default function VinnagamApp() {
  const bootstrapped = useRef(false);
  const [lang, setLang] = useState('ta');
  const t = TRANSLATIONS[lang];
  const [activeTab, setActiveTab] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [session, setSession] = useState({});
  const currentUser = session.user;
  const [users, setUsers] = useState([]);
  const [team, setTeam] = useState([]);
  const [memberSearch, setMemberSearch] = useState('');
  const [directoryScope, setDirectoryScope] = useState('members');
  const [officerLink, setOfficerLink] = useState('');
  const [constituencies, setConstituencies] = useState([]);
  const [content, setContent] = useState({ news: [], obituaries: [], gallery: [], count: 0 });
  const [portalError, setPortalError] = useState('');
  const [newsIndex, setNewsIndex] = useState(0);
  const [obitIndex, setObitIndex] = useState(0);
  const [galleryFilter, setGalleryFilter] = useState('all');
  const [currentVaultDocs, setCurrentVaultDocs] = useState([]);
  const [sentQueries, setSentQueries] = useState([]);
  const [busy, setBusy] = useState(false);
  const [editor, setEditor] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(Boolean(RESET_TOKEN || VERIFY_TOKEN || INVITE_TOKEN || REFERRAL || INITIAL_LINK.pathname === '/register'));
  const [authMode, setAuthMode] = useState(RESET_TOKEN ? 'reset' : VERIFY_TOKEN ? 'verify' : INVITE_TOKEN ? 'setup' : 'register');
  const [toast, setToast] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [authError, setAuthError] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [regForm, setRegForm] = useState({ lat: '', lng: '', referredBy: REFERRAL, constituency: '', manualConstituency: false });
  const [lookupMessage, setLookupMessage] = useState('');
  const [fmForm, setFmForm] = useState(NEW_MEMBER);
  const [queryForm, setQueryForm] = useState({ recipientTeam: 'Village Level Office Bearer', subject: '', message: '' });

  const isAdminOrBearer = currentUser?.approved && ['Admin', 'Village Level Office Bearer'].includes(currentUser.role);
  const canPostContent = currentUser?.approved && ['Admin', 'Village Level Office Bearer', 'Event Organising Team'].includes(currentUser.role);
  const newsList = content.news.length || !SHOW_SAMPLE_CONTENT ? content.news : INITIAL_NEWS;
  const obituaries = content.obituaries;
  const gallery = content.gallery.length || !SHOW_SAMPLE_CONTENT ? content.gallery : INITIAL_GALLERY;
  const onboardedFamiliesCount = content.count;
  const onboardingPercent = Math.min(100, Math.round(onboardedFamiliesCount / 5));

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5500);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (message) => setToast({ message });
  const refreshSession = async () => setSession(await request('session'));
  const refreshContent = async () => {
    setContent(await request('content'));
    setNewsIndex(0);
    setObitIndex(0);
  };
  const refreshDirectory = async () => setUsers((await request('directory')).users);
  const refreshTeam = async () => setTeam((await request('team')).users);

  useEffect(() => {
    if (bootstrapped.current) return;
    bootstrapped.current = true;
    if (INVITE_TOKEN || RESET_TOKEN || VERIFY_TOKEN || LINK_PARAMS.has('ref')) window.history.replaceState(null, '', window.location.pathname + window.location.search);
    Promise.allSettled([refreshSession(), refreshContent(), refreshTeam()]).then((results) => {
      if (results.some((result) => result.status === 'rejected')) {
        setPortalError('The portal could not connect. Reload the page to retry.');
      }
    });
  }, []);

  useEffect(() => {
    if (!showAuthModal || authMode !== 'register' || constituencies.length) return;
    let cancelled = false;
    request('constituencies').then((result) => {
      if (!cancelled) setConstituencies(result.constituencies);
    }).catch(() => {
      if (!cancelled) setLookupMessage('The constituency list could not load. Reopen registration to retry.');
    });
    return () => { cancelled = true; };
  }, [showAuthModal, authMode, constituencies.length]);

  const { lat, lng, manualConstituency } = regForm;
  useEffect(() => {
    if (!showAuthModal || authMode !== 'register' || !session.csrf || !lat || !lng || manualConstituency) return;
    let cancelled = false;
    setLookupMessage('Finding the Assembly constituency…');
    const timer = setTimeout(async () => {
      try {
        const result = await request('locate-constituency', { body: { lat, lng }, csrf: session.csrf });
        if (cancelled) return;
        setRegForm((form) => ({ ...form, constituency: String(result.constituency ?? '') }));
        setLookupMessage(result.constituency ? 'Constituency selected from the map pin. Confirm it before submitting.' : 'The pin did not match a single constituency. Choose the number below.');
      } catch {
        if (!cancelled) setLookupMessage('Could not look up the constituency. Choose the number below.');
      }
    }, 250);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [lat, lng, manualConstituency, session.csrf, showAuthModal, authMode]);

  useEffect(() => {
    if (newsList.length < 2) return;
    const timer = setInterval(() => setNewsIndex((index) => (index + 1) % newsList.length), 6000);
    return () => clearInterval(timer);
  }, [newsList.length]);

  useEffect(() => {
    setCurrentVaultDocs([]);
    setSentQueries([]);
    setUsers([]);
    setOfficerLink('');
    if (!currentUser?.approved) return;
    let cancelled = false;
    const loads = {
      vault: ['vault', 'files', setCurrentVaultDocs],
      query: ['queries', 'queries', setSentQueries],
      bearers: isAdminOrBearer && ['directory', 'users', setUsers],
    };
    const load = loads[activeTab];
    if (load) {
      const [action, property, setData] = load;
      request(action).then((result) => {
        if (!cancelled) setData(result[property]);
      }).catch((error) => {
        if (!cancelled) showToast(error.message);
      });
    }
    return () => { cancelled = true; };
  }, [activeTab, currentUser?.id, currentUser?.approved, isAdminOrBearer]);

  useEffect(() => {
    setAcceptedTerms(false);
    setAuthError('');
  }, [authMode, showAuthModal]);

  const { activeObituaries, allSortedObituaries } = useMemo(() => {
    const sorted = [...obituaries].sort((a, b) => b.passedDate.localeCompare(a.passedDate));
    const active = sorted.map((ob) => {
      const daysElapsed = daysSince(ob.passedDate);
      return { ...ob, daysElapsed, daysLeft: Math.max(0, 30 - daysElapsed) };
    }).filter((ob) => ob.daysElapsed >= 0 && ob.daysElapsed <= 30);
    return { activeObituaries: active, allSortedObituaries: sorted };
  }, [obituaries]);

  const save = (action, body = {}, id) => request(action, { body, id, csrf: session.csrf });

  const run = async (work, onError = (message) => showToast(message)) => {
    if (busy) return;
    setBusy(true);
    try {
      await work();
    } catch (error) {
      onError(error.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCopyReferral = async () => {
    if (currentUser && !currentUser.referralCode) return;
    const link = new URL('/register', window.location.origin);
    if (currentUser?.referralCode) link.hash = new URLSearchParams({ ref: currentUser.referralCode });
    try {
      await navigator.clipboard.writeText(link.href);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 3000);
    } catch {
      window.prompt('Copy this registration link', link.href);
    }
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (!regForm.lat || !regForm.lng) {
      setAuthError('Use your current location or tap your home on the map.');
      return;
    }
    data.set('acceptedTerms', acceptedTerms);
    data.set('termsVersion', session.termsVersion || '');
    setAuthError('');
    run(async () => {
      await save('register', data);
      setRegForm({ lat: '', lng: '', referredBy: '', constituency: '', manualConstituency: false });
      setAuthMode('login');
      showToast('Registration submitted. Sign in to check your approval status.');
    }, setAuthError);
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setAuthError('');
    run(async () => {
      await save('login', fields);
      await refreshSession();
      setShowAuthModal(false);
      setActiveTab('vault');
    }, setAuthError);
  };

  const handleSetupSubmit = (e) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setAuthError('');
    run(async () => {
      await save('setup', { ...fields, token: INVITE_TOKEN, acceptedTerms, termsVersion: session.termsVersion });
      setAuthMode('login');
      showToast('Password set. Sign in with your email.');
    }, setAuthError);
  };

  const handleRecovery = (action, e) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setAuthError('');
    run(async () => {
      const token = action === 'verify-email' ? VERIFY_TOKEN : RESET_TOKEN;
      await save(action, { ...fields, token });
      if (action === 'verify-email') await refreshSession();
      setAuthMode('login');
      showToast(action === 'password-reset-request'
        ? 'If this email is verified, a reset link will be sent.'
        : action === 'verify-email' ? 'Email verified.' : 'Password changed. Sign in with your new password.');
    }, setAuthError);
  };

  const manageable = (user) => user.role !== 'Admin' && user.id !== currentUser?.id
    && (user.role !== 'Village Level Office Bearer' || currentUser?.role === 'Admin');

  const handleStatus = (user) => run(async () => {
    await save('member-status', { active: !user.active }, user.id);
    await Promise.all([refreshDirectory(), refreshTeam()]);
  });

  const handleOfficerReset = (user) => run(async () => {
    const result = await save('password-reset-link', {}, user.id);
    setOfficerLink(result.url);
  });

  const handleLogout = () => run(async () => {
    setOfficerLink('');
    await save('logout');
    setSession({});
    setUsers([]);
    setSentQueries([]);
    setCurrentVaultDocs([]);
    setEditor(null);
    await refreshSession();
  });

  const handleAddFamilyMember = (e) => {
    e.preventDefault();
    run(async () => {
      const result = await save('member', fmForm);
      await refreshSession();
      setFmForm(NEW_MEMBER);
      showToast(result.invited
        ? result.mailAccepted ? 'Family member added. Setup email submitted for delivery.' : 'Family member added. Email failed. Use Resend invitation to try again.'
        : 'Family member added.');
    });
  };

  const handleResend = (id) => run(async () => {
    const result = await save('resend', {}, id);
    showToast(result.mailAccepted ? 'Setup email submitted for delivery.' : 'Email failed. Try again later.');
  });

  const handleVaultUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const body = new FormData();
    body.set('file', file);
    run(async () => {
      const result = await save('vault-upload', body);
      setCurrentVaultDocs(result.files);
      showToast('File saved to your private vault.');
    });
  };

  const handleDeleteVaultFile = (id) => {
    if (!window.confirm('Delete this file from your vault?')) return;
    run(async () => setCurrentVaultDocs((await save('vault-delete', {}, id)).files));
  };

  const handleRoleChange = (id, role) => run(async () => {
    await save('role', { role }, id);
    await Promise.all([refreshDirectory(), refreshTeam()]);
    showToast('Member role updated.');
  });

  const handleApproveUser = (id) => run(async () => {
    await save('approve', {}, id);
    await Promise.all([refreshDirectory(), refreshContent()]);
    showToast('Family registration approved.');
  });

  const handleSendQuery = (e) => {
    e.preventDefault();
    run(async () => {
      const result = await save('query', queryForm);
      setSentQueries(result.queries);
      setQueryForm({ ...queryForm, subject: '', message: '' });
      showToast('Query sent to the selected team.');
    });
  };

  const handlePublish = (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    run(async () => {
      await save('publish', data, editor.item?.id);
      setEditor(null);
      await refreshContent();
      showToast('Published.');
    });
  };

  const handleDeletePost = () => {
    if (!window.confirm('Remove this post and its media from the website?')) return;
    run(async () => {
      await save('post-delete', {}, editor.item.id);
      setEditor(null);
      await refreshContent();
    });
  };

  const directory = (isAdminOrBearer ? users : team)
    .filter((user) => !isAdminOrBearer || directoryScope !== 'families' || (user.hasFamily && user.canAddMembers))
    .filter((user) => [user.name, user.role, user.phone, user.email, user.rationCard, user.memberId, user.constituency]
      .some((value) => String(value ?? '').toLowerCase().includes(memberSearch.trim().toLowerCase())));
  const currentVaultUsed = currentVaultDocs.reduce((sum, file) => sum + Number(file.size), 0);
  const vaultPercent = Math.min(100, Math.round((currentVaultUsed / MAX_VAULT_BYTES) * 100));

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9F5] text-slate-900">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0F4C3A] text-white px-5 py-3.5 rounded-xl shadow-2xl border border-[#D4AF37] flex items-center gap-3 max-w-md animate-bounce">
          <CheckCircle className="w-5 h-5 text-[#D4AF37] shrink-0" />
          <span role="status" className="text-sm font-medium">{toast.message}</span>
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
                {currentUser.photo ? <img src={currentUser.photo} alt=""
                  className="w-7 h-7 rounded-full object-cover border border-[#D4AF37]" /> :
                  <Users className="w-7 h-7 text-emerald-100" />}
                <div className="text-left leading-tight">
                  <div className="text-xs font-bold text-white truncate max-w-[130px]">{currentUser.name}</div>
                  <div className="text-[10px] text-[#D4AF37] font-semibold">{currentUser.role}</div>
                </div>
                <button
                  onClick={handleLogout} disabled={busy}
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
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle menu"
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
              {currentUser ? (
                <button type="button" onClick={() => { setMobileMenuOpen(false); handleLogout(); }} disabled={busy}
                  className="flex-1 py-2 rounded-lg border border-white/30 text-white font-semibold text-sm">{t.btnLogout}</button>
              ) : <>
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
              </>}
            </div>
          </div>
        )}
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 space-y-10">
        {portalError && <p role="alert" className="rounded-xl bg-amber-100 p-3 text-sm">{portalError}</p>}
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
                    {(!currentUser || currentUser.referralCode) && <button
                      onClick={handleCopyReferral}
                      className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/30 text-white font-semibold text-sm sm:text-base transition flex items-center gap-2"
                    >
                      <Share2 className="w-5 h-5 text-[#D4AF37]" />
                      {copiedRef ? t.copied : currentUser ? t.copyReferral : 'Share registration link'}
                    </button>}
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
                      <Lock className="w-4 h-4 text-[#D4AF37]" /> Free 20 MB per account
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
                  {canPostContent && <button type="button" onClick={() => setEditor({ kind: 'news' })}
                    className="px-4 py-2 rounded-xl bg-[#0F4C3A] text-white text-sm font-bold">Add news</button>}
                  <button aria-label="Previous news" disabled={newsList.length < 2}
                    onClick={() => setNewsIndex((prev) => (prev - 1 + newsList.length) % newsList.length)}
                    className="p-2 rounded-full bg-white border border-slate-200 hover:bg-slate-100"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button aria-label="Next news" disabled={newsList.length < 2}
                    onClick={() => setNewsIndex((prev) => (prev + 1) % newsList.length)}
                    className="p-2 rounded-full bg-white border border-slate-200 hover:bg-slate-100"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {newsList.length === 0 && <p className="text-sm text-slate-600">No community updates published yet.</p>}
              {newsList[newsIndex] && (
                <div className="bg-white rounded-2xl overflow-hidden shadow-md border border-slate-200 grid md:grid-cols-12">
                  <div className="md:col-span-6 h-64 md:h-80 relative">
                    {newsList[newsIndex].image ? <img
                      src={newsList[newsIndex].image}
                      alt={newsList[newsIndex].titleEn}
                      className="w-full h-full object-cover"
                    /> : <div className="w-full h-full bg-emerald-50 grid place-items-center"><Calendar className="w-16 h-16 text-emerald-700" /></div>}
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
                      {canPostContent && content.news.includes(newsList[newsIndex]) &&
                        <button type="button" className="text-sm font-bold text-[#0F4C3A] underline"
                          onClick={() => setEditor({ kind: 'news', item: newsList[newsIndex] })}>Edit news</button>}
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
                      onClick={() => setEditor({ kind: 'obituary' })}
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
                      {ob.photo ? <img
                        src={ob.photo}
                        alt={ob.nameEn}
                        className="w-full h-full object-cover object-center"
                      /> : <Heart className="w-full h-full p-12 text-rose-700" />}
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
                  onClick={() => setEditor({ kind: 'obituary' })}
                  className="px-4 py-2.5 rounded-xl bg-[#0F4C3A] text-white font-bold text-sm flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Add Obituary Notice
                </button>
              )}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {allSortedObituaries.map((ob) => {
                const diffDays = daysSince(ob.passedDate);
                const isActiveHome = diffDays >= 0 && diffDays <= 30;
                return (
                  <div
                    key={ob.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col items-center text-center shadow-sm"
                  >
                    <div className="w-44 h-44 rounded-2xl overflow-hidden border-4 border-slate-300 mb-4 shrink-0">
                      {ob.photo ? <img src={ob.photo} alt={ob.nameEn} className="w-full h-full object-cover" /> :
                        <Heart className="w-full h-full p-12 text-rose-700" />}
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
                    {canPostContent && content.obituaries.includes(ob) &&
                      <button type="button" className="mt-2 text-sm font-bold text-[#0F4C3A] underline"
                        onClick={() => setEditor({ kind: 'obituary', item: ob })}>Edit obituary</button>}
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

            {canPostContent && <button type="button" onClick={() => setEditor({ kind: 'gallery' })}
              className="px-4 py-2 rounded-xl bg-[#0F4C3A] text-white text-sm font-bold flex items-center gap-2">
              <Upload className="w-4 h-4" /> Upload photo or video
            </button>}
            {!gallery.some((item) => galleryFilter === 'all' || item.type === galleryFilter) &&
              <p className="text-sm text-slate-600">No media published in this section yet.</p>}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
              {gallery.filter((item) => galleryFilter === 'all' || item.type === galleryFilter).map((item) => (
                <article key={item.id} className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
                  <div className="aspect-[4/3] bg-slate-100">
                    {item.type === 'image' ? (
                      <img src={item.url} alt={lang === 'ta' ? item.titleTa : item.titleEn} loading="lazy"
                        width={item.width || undefined} height={item.height || undefined} className="w-full h-full object-contain" />
                    ) : (
                      <video controls playsInline preload="none" poster={item.poster} src={item.url}
                        aria-label={lang === 'ta' ? item.titleTa : item.titleEn} className="w-full h-full object-contain bg-black" />
                    )}
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex justify-between gap-2">
                      <p className="font-bold text-sm text-slate-800 break-words min-w-0">{lang === 'ta' ? item.titleTa : item.titleEn}</p>
                      <span className="text-[11px] uppercase font-bold px-2.5 rounded bg-emerald-50 text-[#0F4C3A] shrink-0 self-start">{item.type}</span>
                    </div>
                    {canPostContent && content.gallery.includes(item) &&
                      <button type="button" className="text-sm font-bold text-[#0F4C3A] underline"
                        onClick={() => setEditor({ kind: 'gallery', item })}>Edit media</button>}
                  </div>
                </article>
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
            {isAdminOrBearer && (
              <details className="rounded-2xl border border-slate-200 bg-white p-4 text-sm">
                <summary className="cursor-pointer font-bold text-[#0F4C3A]">Manage published posts</summary>
                <div className="mt-3 space-y-2">
                  {[
                    ...content.news.map((item) => ({ kind: 'news', label: item.titleEn, item })),
                    ...content.obituaries.map((item) => ({ kind: 'obituary', label: item.nameEn, item })),
                    ...content.gallery.map((item) => ({ kind: 'gallery', label: item.titleEn, item })),
                  ].map(({ kind, label, item }) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2">
                      <span>{label} <span className="text-xs text-slate-500">({kind})</span></span>
                      <button type="button" onClick={() => setEditor({ kind, item })} className="shrink-0 font-bold text-[#0F4C3A] underline">Edit or remove</button>
                    </div>
                  ))}
                  {!content.news.length && !content.obituaries.length && !content.gallery.length && <p>No posts published yet.</p>}
                </div>
              </details>
            )}

            <div className="space-y-4">
              <label className="block text-sm font-bold text-[#0F4C3A]">
                {isAdminOrBearer ? 'Find a member or household' : 'Find an office bearer or volunteer'}
                <input type="search" value={memberSearch} onChange={(e) => setMemberSearch(e.target.value)}
                  className={formField + ' max-w-md'} placeholder={isAdminOrBearer ? 'Name, role, phone, email or last four card characters' : 'Name or role'} />
              </label>
              {isAdminOrBearer && <div className="flex flex-wrap items-center gap-3 text-sm text-[#0F4C3A]">
                <select aria-label="Directory view" value={directoryScope} onChange={(e) => setDirectoryScope(e.target.value)} className="rounded-lg border p-2">
                  <option value="members">All members</option><option value="families">Family leads</option>
                </select>
                <a href="/api/index.php?action=directory-export&kind=members" className="font-bold underline">Export members CSV</a>
                <a href="/api/index.php?action=directory-export&kind=families" className="font-bold underline">Export families CSV</a>
              </div>}
              {isAdminOrBearer && officerLink && <div className="space-y-2 rounded-xl bg-amber-50 p-3 text-sm">
                <label>Single-use reset link. Share privately with the member within 30 minutes.
                  <input readOnly value={officerLink} onFocus={(e) => e.target.select()} className={formField} />
                </label>
                <button type="button" onClick={() => navigator.clipboard.writeText(officerLink).then(() => showToast('Reset link copied.')).catch(() => showToast('Select and copy the link manually.'))} className="mr-3 font-bold underline">Copy link</button>
                <button type="button" onClick={() => setOfficerLink('')} className="font-bold underline">Close link</button>
              </div>}
              {directory.length === 0 && <p className="text-sm text-slate-600">No matching members.</p>}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {directory.map((user) => (
                  <article key={user.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
                    <div className="flex items-center gap-3">
                      {user.photo ? <img src={user.photo} alt="" loading="lazy" className="w-12 h-12 rounded-full object-cover" /> :
                        <Users className="w-8 h-8 text-[#0F4C3A] shrink-0" />}
                      <div>
                        <h3 className="font-extrabold text-slate-900">{user.name}</h3>
                        <p className="text-xs font-bold text-[#0F4C3A]">{user.role}</p>
                      </div>
                    </div>
                    {isAdminOrBearer && <>
                      <div className="text-xs text-slate-600 space-y-1 break-words">
                        {user.phone && <p>{user.phone}</p>}
                        {user.memberId && <p>Member ID: {user.memberId}</p>}
                        {user.referralCount !== undefined && <p>Referrals: {user.referralCount} total · {user.approvedReferralCount} approved</p>}
                        {!user.active && <p className="font-bold text-rose-700">Inactive</p>}
                        {user.rationPhotos?.ration_front && <a className="block underline" href={user.rationPhotos.ration_front}>Review ration card front</a>}
                        {user.rationPhotos?.ration_back && <a className="block underline" href={user.rationPhotos.ration_back}>Review ration card back</a>}
                        {user.email && <p>{user.email}</p>}
                        {user.address && <p>{user.address}</p>}
                        {user.rationCard && <p>Ration card {user.rationCard}</p>}
                        {user.lat && <p>Map pin {user.lat}, {user.lng}</p>}
                        {!user.approved && <p className="text-amber-800 font-bold">Household approval pending</p>}
                        {!user.accountReady && <p className="text-amber-800">Password setup pending</p>}
                      </div>
                      {!user.approved && user.canAddMembers && (
                        <button type="button" disabled={busy} onClick={() => handleApproveUser(user.id)}
                          className="rounded-lg bg-emerald-700 text-white px-3 py-2 text-xs font-bold">Approve household</button>
                      )}
                      {manageable(user) && <div className="flex flex-wrap gap-2 text-xs font-bold text-[#0F4C3A]">
                        <button type="button" disabled={busy} onClick={() => handleStatus(user)} className="rounded-lg border p-2">{user.active ? 'Mark inactive' : 'Mark active'}</button>
                        {user.approved && user.active && user.accountReady && <button type="button" disabled={busy} onClick={() => handleOfficerReset(user)} className="rounded-lg border p-2">Generate password reset link</button>}
                      </div>}
                      {user.approved && user.active && user.accountReady && manageable(user) && (
                        <label className="block text-xs font-bold">Assign role
                          <select disabled={busy} value={user.role} onChange={(e) => handleRoleChange(user.id, e.target.value)}
                            className={formField}>
                            {ROLES.filter((role) => role !== 'Admin' && (role !== 'Village Level Office Bearer' || currentUser.role === 'Admin')).map((role) => <option key={role}>{role}</option>)}
                          </select>
                        </label>
                      )}
                    </>}
                  </article>
                ))}
              </div>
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
                  Each approved login receives a private 20 MB vault for certificates and media.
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
              !currentUser.approved ? (
                <div className="bg-white p-8 rounded-2xl border border-amber-200 space-y-3">
                  <h2 className="font-extrabold text-[#0F4C3A]">Registration pending approval</h2>
                  <p className="text-sm text-slate-600">An administrator or Village Level Office Bearer will review your application. The family profile and vault open after approval.</p>
                  <button type="button" onClick={() => run(refreshSession)} disabled={busy} className="text-sm font-bold text-[#0F4C3A] underline">Check approval status</button>
                </div>
              ) : <div className="grid lg:grid-cols-12 gap-8">
                {/* Left Column: Family Profile & Add Family Member */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                    <div className="flex items-center gap-4">
                      {currentUser.photo ? <img
                        src={currentUser.photo}
                        alt={currentUser.name}
                        className="w-16 h-16 rounded-full object-cover border-2 border-[#D4AF37]"
                      /> : <Users className="w-12 h-12 text-[#0F4C3A]" />}
                      <div>
                        <h3 className="text-lg font-extrabold text-slate-900">{currentUser.name}</h3>
                        <p className="text-xs font-bold text-[#0F4C3A]">{currentUser.role}</p>
                        {currentUser.rationCard && <p className="text-xs text-slate-500">Ration card: {currentUser.rationCard}</p>}
                      </div>
                    </div>
                    <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl space-y-1">
                      <div><strong>Mobile:</strong> {currentUser.phone}</div>
                      <div><strong>Email:</strong> {currentUser.email || 'Not set'}</div>
                      {currentUser.memberId && <div><strong>Member ID:</strong> {currentUser.memberId}</div>}
                      {currentUser.email && !currentUser.emailVerified && <button type="button" disabled={busy}
                        onClick={() => run(async () => { await save('verify-email-send'); showToast('Verification email sent.'); })}
                        className="font-bold text-[#0F4C3A] underline">Verify email for password recovery</button>}
                      {currentUser.hasFamily && <>
                        <div><strong>GPS pin:</strong> {currentUser.lat}, {currentUser.lng}</div>
                        <div><strong>Address:</strong> {currentUser.address}</div>
                      </>}
                    </div>
                    {currentUser.referralCode && <button
                      onClick={handleCopyReferral}
                      className="w-full py-2.5 rounded-xl bg-emerald-50 text-[#0F4C3A] border border-emerald-200 font-bold text-xs flex items-center justify-center gap-2 hover:bg-emerald-100"
                    >
                      <Share2 className="w-4 h-4" /> {t.copyReferral}
                    </button>}
                  </div>

                  {/* Add Family Member Under Same Ration Card */}
                  {currentUser.hasFamily && <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                    <h3 className="text-base font-extrabold text-[#0F4C3A]">
                      Household members
                    </h3>
                    {currentUser.canAddMembers && <form onSubmit={handleAddFamilyMember} className="space-y-3 text-sm">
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
                          <option>Sibling</option>
                          <option>Other</option>
                        </select>
                        <input
                          type="number"
                          required
                          placeholder="Age"
                          min={0}
                          max={125}
                          value={fmForm.age}
                          onChange={(e) => setFmForm({ ...fmForm, age: e.target.value })}
                          className="px-3 py-2 rounded-xl border border-slate-300"
                        />
                      </div>

                      <label className="block">Sex
                        <select value={fmForm.sex} onChange={(e) => setFmForm({ ...fmForm, sex: e.target.value })} className={formField}>
                          <option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option>
                        </select>
                      </label>
                      <label className="flex items-start gap-2 text-xs">
                        <input type="checkbox" required checked={fmForm.permission}
                          onChange={(e) => setFmForm({ ...fmForm, permission: e.target.checked })} />
                        I have permission to add this person, including parent or guardian permission for a child.
                      </label>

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
                        <div className="space-y-2">
                          <label className="block">Email for password setup
                            <input type="email" required value={fmForm.email}
                              onChange={(e) => setFmForm({ ...fmForm, email: e.target.value })} className={formField} />
                          </label>
                          <label className="block">Mobile for member ID (optional)
                            <input type="tel" inputMode="numeric" value={fmForm.phone}
                              onChange={(e) => setFmForm({ ...fmForm, phone: e.target.value })} className={formField} />
                          </label>
                        </div>
                      )}

                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-xl bg-[#0F4C3A] text-white font-bold hover:bg-[#093326]"
                      >
                        + Add Family Member
                      </button>
                    </form>}

                    {(currentUser.familyMembers || []).length > 0 && (
                      <div className="pt-3 border-t border-slate-100 space-y-2">
                        <p className="text-xs font-bold text-slate-500">Linked Household Members:</p>
                        {currentUser.familyMembers.map((m) => (
                          <div key={m.id} className="p-2.5 rounded-xl bg-slate-50 flex items-center justify-between text-xs">
                            <div>
                              <span className="font-bold text-slate-800">{m.name}</span> ({m.relation}, {m.age}y)
                              {m.status === 'active' && <div className="text-emerald-700">Login active</div>}
                              {m.status === 'invited' && <div className="text-amber-800">Password setup pending</div>}
                            </div>
                            {m.status === 'invited' && currentUser.canAddMembers &&
                              <button type="button" disabled={busy} onClick={() => handleResend(m.id)} className="font-bold underline text-[#0F4C3A]">Resend invitation</button>}

                          </div>
                        ))}
                      </div>
                    )}
                  </div>}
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
                      <input type="file" disabled={busy} accept={`application/pdf,${PHOTO_TYPES},${VIDEO_TYPES}`} onChange={handleVaultUpload} className="hidden" />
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
                              <a className="block font-bold text-sm text-[#0F4C3A] truncate underline" href={doc.url}>{doc.name}</a>
                              <p className="text-xs text-slate-500">
                                {(doc.size / (1024 * 1024)).toFixed(2)} MB • Uploaded {doc.date}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => handleDeleteVaultFile(doc.id)} disabled={busy}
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

              {currentUser?.approved ? <form onSubmit={handleSendQuery} className="space-y-4 text-sm">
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
                    <option value="Volunteer">Volunteers Team (10 Members)</option>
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
                  The selected team and trust managers can view this message in the portal.
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#0F4C3A] text-white font-bold flex items-center justify-center gap-2 hover:bg-[#093326]"
                >
                  <Send className="w-4 h-4" /> Send Query
                </button>
              </form> : <p className="text-sm text-slate-600">Sign in with an approved account to send a message.</p>}
            </div>

            <div className="lg:col-span-6 space-y-4">
              <h3 className="text-lg font-extrabold text-[#0F4C3A]">Team messages</h3>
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
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'handover' && (
          <section className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <h2 className="text-2xl font-extrabold text-[#0F4C3A]">{t.navHandover}</h2>
            <p className="text-sm text-slate-700">The developer guide covers installation, database setup, deployment, API routes, permissions, and backups.</p>
            <a href="https://github.com/NaveenSabapathi/vinnagam/blob/main/DEVELOPER.md"
              className="inline-block font-bold text-[#0F4C3A] underline">Open developer guide on GitHub</a>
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
            <p>Thiruvengadampalayam, Perundurai, Erode District, Tamil Nadu.</p>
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
          <div role="dialog" aria-modal="true" aria-label={authMode === 'register' ? t.btnRegister : t.btnLogin}
            className="bg-white rounded-3xl max-w-xl w-full max-h-[90dvh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-5">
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
              <button onClick={() => setShowAuthModal(false)} disabled={busy} aria-label="Close" className="p-1.5 rounded-full hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            {authMode === 'register' && (
              <form key="register" onSubmit={handleRegisterSubmit} className="space-y-3.5 text-sm">
                <p className="text-xs bg-amber-50 border border-amber-200 text-amber-900 p-2.5 rounded-xl font-medium">{t.rationUniqueNote}</p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <label>Full name<input name="name" required maxLength={150} autoComplete="name" className={formField} /></label>
                  <div className="grid grid-cols-2 gap-2">
                    <label>Age<input name="age" type="number" required min={18} max={125} className={formField} /></label>
                    <label>Sex<select name="sex" required className={formField}>
                      <option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option>
                    </select></label>
                  </div>
                  <div className="col-span-full grid grid-cols-[5rem_minmax(0,1fr)] gap-2">
                    <label>AC prefix
                      <select name="constituency" required value={regForm.constituency}
                        onChange={(e) => { setLookupMessage(''); setRegForm({ ...regForm, constituency: e.target.value, manualConstituency: true }); }}
                        className={formField}>
                        <option value="">—</option>
                        {constituencies.map(({ number, name }) => <option key={number} value={number}>{number} · {name}</option>)}
                      </select>
                    </label>
                    <label>WhatsApp mobile<input name="phone" type="tel" inputMode="numeric" required maxLength={25} autoComplete="tel" className={formField} /></label>
                    <p className="col-span-2 text-xs text-slate-600">
                      {constituencies.find(({ number }) => String(number) === regForm.constituency)?.name || 'Choose your Assembly constituency or set your home pin below to fill the prefix.'}
                    </p>
                  </div>
                  <label>Email (optional)<input name="email" type="email" maxLength={150} autoComplete="email" className={formField} /></label>
                  <label>Family ration card<input name="rationCard" required maxLength={48} className={formField} /></label>
                  <label>Referrer’s mobile or member ID (optional)<input name="referredBy" maxLength={32} value={regForm.referredBy}
                    onChange={(e) => setRegForm({ ...regForm, referredBy: e.target.value })} className={formField} /></label>
                </div>
                <PasswordField />
                <label className="block">Profile photo (up to 5 MB)<input name="photo" type="file" accept={PHOTO_TYPES} required className={formField} /></label>
                <div className="grid grid-cols-2 gap-2">
                  <label>Ration card front<input name="rationFront" type="file" accept={PHOTO_TYPES} required className={formField} /></label>
                  <label>Ration card back<input name="rationBack" type="file" accept={PHOTO_TYPES} required className={formField} /></label>
                  <p className="col-span-2 text-xs text-slate-600">Up to 5 MB per side. Both photos appear in your private documents after approval.</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <p className="flex items-center gap-1 text-xs font-bold text-[#0F4C3A]"><MapPin className="w-4 h-4" /> Household location</p>
                  <HouseholdMap lat={regForm.lat} lng={regForm.lng} lang={lang}
                    onSelect={(lat, lng) => setRegForm((form) => ({ ...form, lat, lng, constituency: '', manualConstituency: false }))} />
                  <input type="hidden" name="lat" value={regForm.lat} />
                  <input type="hidden" name="lng" value={regForm.lng} />
                  {lookupMessage && <p className="text-xs text-slate-600" role="status">{lookupMessage}</p>}
                  <label className="block">House address<input name="address" required maxLength={400} autoComplete="street-address" className={formField} /></label>
                </div>
                <Terms lang={lang} value={acceptedTerms} onChange={setAcceptedTerms} version={session.termsVersion} />
                {authError && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-rose-700">{authError}</p>}
                <button type="submit" disabled={busy || !session.csrf} className={formButton}>{busy ? 'Submitting…' : 'Submit family registration'}</button>
              </form>
            )}
            {authMode === 'login' && (
              <form key="login" onSubmit={handleLoginSubmit} className="space-y-4 text-sm">
                <label className="block">Phone, email or member ID<input name="identifier" type="text" required maxLength={150} autoComplete="username" className={formField} /></label>
                <PasswordField existing />
                {authError && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-rose-700">{authError}</p>}
                <button type="submit" disabled={busy || !session.csrf} className={formButton}>{busy ? 'Signing in…' : t.btnLogin}</button>
                <button type="button" onClick={() => setAuthMode('forgot')} className="font-bold text-[#0F4C3A] underline">Forgot password?</button>
              </form>
            )}
            {['forgot', 'reset', 'verify'].includes(authMode) && (
              <form key={authMode} onSubmit={(e) => handleRecovery({
                forgot: 'password-reset-request', reset: 'password-reset-complete', verify: 'verify-email',
              }[authMode], e)} className="space-y-4 text-sm">
                <h3 className="font-bold">{authMode === 'verify' ? 'Verify your email' : 'Reset your password'}</h3>
                {authMode === 'forgot' && <>
                  <label className="block">Verified email<input name="email" type="email" required autoComplete="email" className={formField} /></label>
                  <p className="text-sm text-slate-600">If you don’t have a verified email, ask the trust to share a reset link with you privately.</p>
                </>}
                {authMode === 'reset' && <PasswordField />}
                {authError && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-rose-700">{authError}</p>}
                <button type="submit" disabled={busy || !session.csrf} className={formButton}>
                  {authMode === 'verify' ? 'Verify email' : authMode === 'forgot' ? 'Send reset link' : 'Set new password'}
                </button>
              </form>
            )}
            {authMode === 'setup' && (
              <form key="setup" onSubmit={handleSetupSubmit} className="space-y-4 text-sm">
                <h3 className="font-bold">Set up your family member account</h3>
                <PasswordField />
                <Terms lang={lang} value={acceptedTerms} onChange={setAcceptedTerms} version={session.termsVersion} />
                {authError && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-rose-700">{authError}</p>}
                <button type="submit" disabled={busy || !session.csrf} className={formButton}>{busy ? 'Saving…' : 'Set password'}</button>
              </form>
            )}
          </div>
        </div>
      )}

      {editor && canPostContent && (
        <ContentEditor key={`${editor.kind}-${editor.item?.id || 'new'}`} editor={editor} busy={busy}
          onSubmit={handlePublish} onClose={() => setEditor(null)} onDelete={handleDeletePost} />
      )}
    </div>
  );
}
