import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Fingerprint,
  Eye,
  ShieldAlert,
  ShieldCheck,
  HeartPulse,
  PhoneCall,
  Send,
  FileText,
  UserCheck,
  Activity,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  Stethoscope,
  Globe,
  Radio,
  Lock,
  Unlock,
  RefreshCw,
  ChevronRight,
  Bell,
  Users,
  Terminal,
  PlusCircle,
  Sparkles,
  Ambulance
} from 'lucide-react';

// ============================================================================
// SAMPLE DATA & MULTILINGUAL DICTIONARIES
// ============================================================================

const LANGUAGES = [
  { code: 'en-IN', label: 'English (India)', native: 'English', primary: true },
  { code: 'te-IN', label: 'Telugu', native: 'తెలుగు', primary: true },
  { code: 'hi-IN', label: 'Hindi', native: 'हिंदी', primary: true },
  { code: 'ta-IN', label: 'Tamil', native: 'தமிழ்', primary: false },
  { code: 'kn-IN', label: 'Kannada', native: 'ಕನ್ನಡ', primary: false },
  { code: 'mr-IN', label: 'Marathi', native: 'मराठी', primary: false },
  { code: 'bn-IN', label: 'Bengali', native: 'বাংলা', primary: false },
];

const VOICE_PROMPTS = {
  'en-IN': {
    welcome: 'Would you like to identify a patient? Please scan fingerprint or iris, or say scan fingerprint.',
    identified: 'Patient identified successfully. Medical profile is available.',
    repeatNoise: 'Background siren noise detected. Speech unclear. Could you please repeat that command or use the quick action buttons?',
    confirmNotify: 'Recognized command: Notify family. Please confirm before sending emergency alert and hospital location.',
    notifySent: 'Emergency alert and live hospital GPS location dispatched to registered family contacts.',
    showHistory: 'Displaying complete medical history, surgical records, and baseline vitals.',
    overrideActive: 'Emergency Treat-First override activated. Standard trauma protocol unlocked without delay.',
  },
  'te-IN': {
    welcome: 'మీరు రోగిని గుర్తించాలనుకుంటున్నారా? దయచేసి వేలిముద్ర లేదా ఐరిస్ స్కాన్ చేయండి.',
    identified: 'రోగి విజయవంతంగా గుర్తించబడ్డారు. వైద్య వివరాలు అందుబాటులో ఉన్నాయి.',
    repeatNoise: 'బయట శబ్దం ఎక్కువగా ఉంది. మాట స్పష్టంగా వినిపించలేదు. దయచేసి మళ్ళీ చెప్పండి.',
    confirmNotify: 'కుటుంబానికి సమాచారం పంపడానికి దయచేసి నిర్ధారించండి.',
    notifySent: 'అత్యవసర సందేశం మరియు ఆసుపత్రి లొకేషన్ కుటుంబ సభ్యులకు పంపబడింది.',
    showHistory: 'పూర్తి వైద్య చరిత్ర మరియు శస్త్రచికిత్స వివరాలు చూపించబడుతున్నాయి.',
    overrideActive: 'అత్యవసర చికిత్స ఓవర్‌రైడ్ సక్రియం చేయబడింది.',
  },
  'hi-IN': {
    welcome: 'क्या आप मरीज़ की पहचान करना चाहते हैं? कृपया फिंगरप्रिंट या आईरिस स्कैन करें।',
    identified: 'मरीज़ की पहचान सफलतापूर्वक हो गई है। मेडिकल प्रोफ़ाइल उपलब्ध है।',
    repeatNoise: 'आसपास बहुत शोर है, आवाज़ स्पष्ट नहीं है। कृपया कमांड दोहराएं।',
    confirmNotify: 'परिवार को सूचित करने से पहले कृपया पुष्टि करें।',
    notifySent: 'आपातकालीन अलर्ट और अस्पताल की लोकेशन परिवार को भेज दी गई है।',
    showHistory: 'मरीज़ का पूरा मेडिकल इतिहास और रिपोर्ट दिखाई जा रही है।',
    overrideActive: 'आपातकालीन उपचार ओवरराइड सक्रिय है। इलाज तुरंत शुरू करें।',
  },
  default: {
    welcome: 'Would you like to identify a patient? Please scan fingerprint or iris.',
    identified: 'Patient identified successfully. Medical profile is available.',
    repeatNoise: 'High ambient noise detected. Please repeat your command clearly.',
    confirmNotify: 'Please confirm before dispatching emergency family notifications.',
    notifySent: 'Emergency incident alert and hospital location sent to family.',
    showHistory: 'Showing full medical records and baseline vitals.',
    overrideActive: 'Emergency Treat-First override activated.',
  },
};

const SAMPLE_PATIENTS = [
  {
    id: 'BR-IND-884920',
    abhaId: '91-4829-1044-7721',
    name: 'Arjun Rao',
    age: 34,
    gender: 'Male',
    bloodGroup: 'O-',
    rhAlert: 'UNIVERSAL DONOR • RARE O-NEGATIVE',
    allergies: ['Penicillin (Severe Anaphylaxis)', 'Sulfa Drugs'],
    conditions: ['Type 1 Diabetes Mellitus', 'Mild Hypertension'],
    medications: [
      { name: 'Insulin Glargine (Lantus)', dosage: '24 Units SC', frequency: 'Once daily at bedtime' },
      { name: 'Insulin Aspart (NovoRapid)', dosage: '6-10 Units SC', frequency: 'Before meals' },
      { name: 'Telmisartan', dosage: '40 mg Oral', frequency: 'Morning' },
    ],
    criticalNote: 'Check capillary blood glucose immediately. Carries insulin pump sensor on left upper arm. Do NOT administer Penicillin-class antibiotics.',
    vitalsBaseline: {
      bp: '126/82 mmHg',
      hr: '74 bpm',
      spo2: '99%',
      weight: '76 kg',
      lastUpdated: '14 Oct 2026',
    },
    surgicalHistory: [
      { year: '2019', procedure: 'Laparoscopic Appendectomy', hospital: 'KIMS Hospital, Hyderabad' },
    ],
    organDonor: true,
    dnrStatus: 'Full Code (Resuscitate)',
    hospital: {
      name: 'Apollo Emergency & Trauma Center',
      branch: 'Health City, Visakhapatnam',
      distance: '3.4 km • ETA 7 mins',
      coords: '17.7589° N, 83.3156° E',
      traumaBay: 'Trauma Bay 02 (Pre-Alerted)',
    },
    contacts: [
      {
        name: 'Kavitha Rao',
        relation: 'Spouse',
        phone: '+91 98480 31294',
        preferredLang: 'Telugu / English',
        priority: 'Primary',
      },
      {
        name: 'Dr. Venkat Rao',
        relation: 'Father',
        phone: '+91 94401 77812',
        preferredLang: 'Telugu',
        priority: 'Secondary',
      },
    ],
    speechSummary: {
      'en-IN':
        'Patient identified successfully. Arjun Rao, 34 year old male. Blood group O Negative. Critical Allergy: Penicillin causes severe anaphylaxis. Existing conditions: Type 1 Diabetes and Hypertension. Current medications: Insulin Glargine, Insulin Aspart, and Telmisartan.',
      'te-IN':
        'రోగి గుర్తించబడ్డారు. అర్జున్ రావు, 34 సంవత్సరాలు. బ్లడ్ గ్రూప్ ఓ నెగటివ్. తీవ్రమైన అలెర్జీ: పెన్సిలిన్ ఇవ్వకూడదు. టైప్ 1 డయాబెటిస్ మరియు బీపీ ఉన్నాయి. ప్రస్తుతం ఇన్సులిన్ మరియు టెల్మిసార్టన్ వాడుతున్నారు.',
      'hi-IN':
        'मरीज़ की पहचान हो गई है। अर्जुन राव, उम्र 34 वर्ष। ब्लड ग्रुप ओ नेगेटिव। गंभीर एलर्जी: पेनिसिलिन से एनाफिलेक्सिस का खतरा है। इन्हें टाइप 1 डायबिटीज और हाई बीपी है। वर्तमान दवाएं: इंसुलिन और टेल्मिसर्टन।',
    },
  },
  {
    id: 'BR-IND-552109',
    abhaId: '91-7392-5510-3389',
    name: 'Priya Sharma',
    age: 29,
    gender: 'Female',
    bloodGroup: 'AB+',
    rhAlert: 'UNIVERSAL RECIPIENT',
    allergies: ['Peanuts (Airway Edema)', 'Natural Rubber Latex'],
    conditions: ['Moderate Persistent Asthma', 'Gestational History: None'],
    medications: [
      { name: 'Budesonide / Formoterol Inhaler', dosage: '200/6 mcg', frequency: '2 puffs twice daily' },
      { name: 'Salbutamol Rescue Inhaler', dosage: '100 mcg', frequency: 'PRN for wheezing' },
      { name: 'Montelukast', dosage: '10 mg Oral', frequency: 'Nightly' },
    ],
    criticalNote: 'USE LATEX-FREE GLOVES & CATHETERS ONLY. High risk of bronchospasm under trauma stress; keep nebulized bronchodilators ready.',
    vitalsBaseline: {
      bp: '112/74 mmHg',
      hr: '78 bpm',
      spo2: '98%',
      weight: '58 kg',
      lastUpdated: '02 Nov 2026',
    },
    surgicalHistory: [
      { year: '2022', procedure: 'Right Clavicle ORIF (Sports Injury)', hospital: 'Max Super Speciality, Delhi' },
    ],
    organDonor: true,
    dnrStatus: 'Full Code (Resuscitate)',
    hospital: {
      name: 'CARE Super Speciality Trauma Unit',
      branch: 'Banjara Hills, Hyderabad',
      distance: '4.1 km • ETA 9 mins',
      coords: '17.4126° N, 78.4392° E',
      traumaBay: 'Trauma Bay 01 (Latex-Free Prepped)',
    },
    contacts: [
      {
        name: 'Rohan Sharma',
        relation: 'Brother',
        phone: '+91 98112 64098',
        preferredLang: 'Hindi / English',
        priority: 'Primary',
      },
      {
        name: 'Meera Sharma',
        relation: 'Mother',
        phone: '+91 98104 22910',
        preferredLang: 'Hindi',
        priority: 'Secondary',
      },
    ],
    speechSummary: {
      'en-IN':
        'Patient identified successfully. Priya Sharma, 29 year old female. Blood group A B Positive. Critical Allergies: Peanuts and Natural Rubber Latex. Use latex-free equipment only. Condition: Moderate Persistent Asthma. Medications: Budesonide inhaler and Montelukast.',
      'te-IN':
        'రోగి గుర్తించబడ్డారు. ప్రియా శర్మ, 29 సంవత్సరాలు. బ్లడ్ గ్రూప్ ఏబీ పాజిటివ్. అలెర్జీలు: వేరుశెనగ మరియు లాటెక్స్. లాటెక్స్ లేని గ్లోవ్స్ మాత్రమే వాడండి. ఆస్తమా వ్యాధి ఉంది.',
      'hi-IN':
        'मरीज़ की पहचान हो गई है। प्रिया शर्मा, उम्र 29 वर्ष। ब्लड ग्रुप ए बी पॉजिटिव। गंभीर एलर्जी: मूंगफली और लेटेक्स। केवल लेटेक्स-फ्री उपकरण का उपयोग करें। इन्हें अस्थमा है।',
    },
  },
  {
    id: 'BR-IND-309471',
    abhaId: '91-2098-8841-6190',
    name: 'Mohammed Farooq',
    age: 58,
    gender: 'Male',
    bloodGroup: 'B+',
    rhAlert: 'ON DUAL ANTIPLATELET THERAPY (BLEEDING RISK)',
    allergies: ['Aspirin-induced Urticaria', 'Iodinated Contrast Dye (Mild)'],
    conditions: ['Coronary Artery Disease (DES Stent 2024)', 'Hypertension', 'Dyslipidemia'],
    medications: [
      { name: 'Clopidogrel', dosage: '75 mg Oral', frequency: 'Once daily (Blood Thinner)' },
      { name: 'Atorvastatin', dosage: '40 mg Oral', frequency: 'Nightly' },
      { name: 'Metoprolol Succinate', dosage: '50 mg Oral', frequency: 'Once daily' },
    ],
    criticalNote: 'HIGH HEMORRHAGE RISK: Patient takes Clopidogrel daily for 2024 LAD cardiac stent. Pre-medicate before contrast CT scans.',
    vitalsBaseline: {
      bp: '134/84 mmHg',
      hr: '64 bpm',
      spo2: '97%',
      weight: '81 kg',
      lastUpdated: '19 Nov 2026',
    },
    surgicalHistory: [
      { year: '2024', procedure: 'PTCA with Drug-Eluting Stent to LAD', hospital: 'Asian Heart Institute, Mumbai' },
    ],
    organDonor: false,
    dnrStatus: 'Full Code (Resuscitate)',
    hospital: {
      name: 'Aster Medcity Emergency & Cardiac Hub',
      branch: 'Kochi / Regional Referral',
      distance: '2.8 km • ETA 6 mins',
      coords: '10.0442° N, 76.2764° E',
      traumaBay: 'Cardiac Trauma Bay 03',
    },
    contacts: [
      {
        name: 'Ayesha Farooq',
        relation: 'Wife',
        phone: '+91 98950 41287',
        preferredLang: 'English / Hindi',
        priority: 'Primary',
      },
      {
        name: 'Tariq Farooq',
        relation: 'Son',
        phone: '+91 97461 89023',
        preferredLang: 'English',
        priority: 'Secondary',
      },
    ],
    speechSummary: {
      'en-IN':
        'Patient identified successfully. Mohammed Farooq, 58 year old male. Blood group B Positive. Warning: On Clopidogrel blood thinner for a 2024 cardiac stent. Allergies: Contrast dye and Aspirin. Conditions: Coronary Artery Disease and Hypertension.',
      'te-IN':
        'రోగి గుర్తించబడ్డారు. మహమ్మద్ ఫరూక్, 58 సంవత్సరాలు. బ్లడ్ గ్రూప్ బి పాజిటివ్. హెచ్చరిక: గుండె స్టెంట్ కోసం రక్తం పలుచబడే మందు క్లోపిడోగ్రెల్ వాడుతున్నారు.',
      'hi-IN':
        'मरीज़ की पहचान हो गई है। मोहम्मद फारूक, उम्र 58 वर्ष। ब्लड ग्रुप बी पॉजिटिव। चेतावनी: 2024 हार्ट स्टेंट के कारण क्लोपिडोग्रेल खून पतला करने की दवा ले रहे हैं।',
    },
  },
];

// Code-mixed & Multilingual Intent Parser
function parseMultilingualCommand(rawText) {
  const text = rawText.toLowerCase().trim();
  if (!text) return { intent: 'UNKNOWN', confidence: 0 };

  // Confirmations
  if (
    /\b(confirm|yes|send it|approve|haan|ha|bhejo|avunu|pampandi|ok|proceed)\b/.test(text) &&
    !text.includes('cancel')
  ) {
    return { intent: 'CONFIRM_NOTIFY', confidence: 0.96, label: 'Confirm Notification Dispatch' };
  }

  // Cancel
  if (/\b(cancel|stop|no|nahi|vaddu|abort)\b/.test(text)) {
    return { intent: 'CANCEL_ACTION', confidence: 0.95, label: 'Cancel Pending Action' };
  }

  // Notify Family (English, Hinglish, Tenglish, Hindi, Telugu)
  if (
    /\b(notify|family|contact|alert|relative|ghar|parivar|kutumbam|inform|batao|cheppandi|pampinchandi)\b/.test(
      text
    )
  ) {
    return { intent: 'NOTIFY_FAMILY', confidence: 0.94, label: 'Notify Emergency Contacts' };
  }

  // Show Medical History / Records
  if (
    /\b(history|record|records|surgery|surgical|vitals|profile|report|chupinchandi|dikhao|vivaralu|details)\b/.test(
      text
    )
  ) {
    return { intent: 'SHOW_HISTORY', confidence: 0.93, label: 'Open Medical History & Vitals' };
  }

  // Read Aloud Summary
  if (/\b(read|speak|repeat|aloud|summary|allergies|blood|boliye|chadivinchandi|vinipinchandi)\b/.test(text)) {
    return { intent: 'READ_SUMMARY', confidence: 0.95, label: 'Read Aloud Critical Summary' };
  }

  // Biometric Scan Triggers
  if (/\b(fingerprint|finger|thumb|biometric|scan|velimudra|angutha)\b/.test(text)) {
    return { intent: 'SCAN_FINGERPRINT', confidence: 0.96, label: 'Initiate Fingerprint Scan' };
  }

  if (/\b(iris|eye|retina|kన్ను|aankh)\b/.test(text)) {
    return { intent: 'SCAN_IRIS', confidence: 0.95, label: 'Initiate Iris Scan' };
  }

  // Start Identification
  if (/\b(identify|start|emergency|patient|rogi|mareez)\b/.test(text)) {
    return { intent: 'START_ID', confidence: 0.91, label: 'Launch Emergency Identification' };
  }

  return { intent: 'UNKNOWN', confidence: 0.42, label: 'Unrecognized Utterance' };
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // User Role & Access Control
  const [role, setRole] = useState('responder'); // 'responder' | 'doctor' | 'patient'
  const [emergencyOverride, setEmergencyOverride] = useState(false);

  // Language & Voice Engine State
  const [language, setLanguage] = useState('en-IN');
  const [showAllLanguages, setShowAllLanguages] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceCaption, setVoiceCaption] = useState(
    'BioRescue Voice Engine ready. Select "Start Emergency Identification" or press the mic.'
  );

  // Speech Recognition & Noise Handling State
  const [isListening, setIsListening] = useState(false);
  const [noiseLevel, setNoiseLevel] = useState('quiet'); // 'quiet' | 'siren'
  const [transcript, setTranscript] = useState('');
  const [manualCommand, setManualCommand] = useState('');
  const [voiceErrorBanner, setVoiceErrorBanner] = useState(null);
  const recognitionRef = useRef(null);

  // Emergency Workflow & Patient State
  const [workflowStep, setWorkflowStep] = useState('idle'); // 'idle' | 'biometric' | 'dashboard'
  const [biometricMode, setBiometricMode] = useState('fingerprint'); // 'fingerprint' | 'iris'
  const [scanProgress, setScanProgress] = useState(0);
  const [isScanning, setIsScanning] = useState(false);
  const [selectedSampleIdx, setSelectedSampleIdx] = useState(0);
  const [identifiedPatient, setIdentifiedPatient] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'records' | 'contacts' | 'audit'

  // Family Notification Confirmation & Delivery State
  const [pendingNotification, setPendingNotification] = useState(null);
  const [notificationSentLog, setNotificationSentLog] = useState([]);

  // Security & Audit Log
  const [auditLogs, setAuditLogs] = useState([
    {
      id: 'LOG-1001',
      time: new Date(Date.now() - 420000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      actor: 'Paramedic K. Suresh (AMB-108-AP)',
      action: 'System Session Initialized',
      detail: 'TLS 1.3 Encrypted • ABDM Health Stack Verified',
      severity: 'info',
    },
  ]);

  const addAuditLog = useCallback((action, detail, severity = 'info', customActor = null) => {
    const actorMap = {
      responder: 'Paramedic K. Suresh (AMB-108)',
      doctor: 'Dr. Ananya Nair (Trauma MD)',
      patient: 'Arjun Rao (Verified Citizen)',
    };
    setAuditLogs((prev) => [
      {
        id: `LOG-${1002 + prev.length}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        actor: customActor || actorMap[role],
        action,
        detail,
        severity,
      },
      ...prev,
    ]);
  }, [role]);

  // Text-to-Speech (SpeechSynthesis + Visual Captions)
  const speakText = useCallback(
    (text, langOverride = null) => {
      setVoiceCaption(text);
      if (isMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setIsSpeaking(true);
        const timer = setTimeout(() => setIsSpeaking(false), Math.min(4000, Math.max(1800, text.length * 45)));
        return () => clearTimeout(timer);
      }

      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        const targetLang = langOverride || language;
        utterance.lang = targetLang;
        utterance.rate = 0.98;
        utterance.pitch = 1.0;

        const voices = window.speechSynthesis.getVoices();
        const matchedVoice =
          voices.find((v) => v.lang.toLowerCase().includes(targetLang.toLowerCase())) ||
          voices.find((v) => v.lang.toLowerCase().includes('en-in')) ||
          voices[0];
        if (matchedVoice) utterance.voice = matchedVoice;

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        window.speechSynthesis.speak(utterance);
      } catch {
        setIsSpeaking(false);
      }
    },
    [isMuted, language]
  );

  // Get localized prompt helper
  const getPrompt = useCallback(
    (key) => {
      const dict = VOICE_PROMPTS[language] || VOICE_PROMPTS.default;
      return dict[key] || VOICE_PROMPTS.default[key];
    },
    [language]
  );

  // Step 1: Launch Emergency Identification
  const handleStartIdentification = useCallback(() => {
    setWorkflowStep('biometric');
    setScanProgress(0);
    setIsScanning(false);
    setVoiceErrorBanner(null);
    const prompt = getPrompt('welcome');
    speakText(prompt);
    addAuditLog('Emergency Identification Initiated', 'Awaiting biometric verification (Fingerprint / Iris)', 'warning');
  }, [getPrompt, speakText, addAuditLog]);

  // Step 2: Run Biometric Verification Simulation
  const triggerBiometricScan = useCallback(
    (mode = biometricMode, patientIndex = selectedSampleIdx) => {
      setBiometricMode(mode);
      setWorkflowStep('biometric');
      setIsScanning(true);
      setScanProgress(10);
      setVoiceErrorBanner(null);

      addAuditLog(
        `Biometric Scan Started (${mode === 'fingerprint' ? 'Fingerprint' : 'Iris'})`,
        'Capturing template & querying encrypted emergency index',
        'info'
      );

      let progress = 10;
      const interval = setInterval(() => {
        progress += 18;
        if (progress >= 100) {
          clearInterval(interval);
          setScanProgress(100);
          setIsScanning(false);
          const patient = SAMPLE_PATIENTS[patientIndex];
          setIdentifiedPatient(patient);
          setWorkflowStep('dashboard');
          setActiveTab('overview');

          const summarySpeech =
            patient.speechSummary[language] ||
            `${getPrompt('identified')} ${patient.speechSummary['en-IN']}`;
          speakText(summarySpeech);

          addAuditLog(
            `Patient Identified: ${patient.name} (${patient.id})`,
            `Match Confidence: 99.7% via ${mode.toUpperCase()} • Blood Group: ${patient.bloodGroup}`,
            'success'
          );
        } else {
          setScanProgress(progress);
        }
      }, 260);
    },
    [biometricMode, selectedSampleIdx, language, getPrompt, speakText, addAuditLog]
  );

  // Step 3: Trigger Family Notification Confirmation Flow
  const initiateFamilyNotification = useCallback(
    (recognizedPhrase = 'Notify family') => {
      if (!identifiedPatient) {
        setVoiceErrorBanner('Identify a patient first before dispatching family notifications.');
        return;
      }
      setPendingNotification({
        recognizedPhrase,
        patient: identifiedPatient,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
      speakText(getPrompt('confirmNotify'));
      addAuditLog(
        'Notification Confirmation Requested',
        `Voice/UI trigger: "${recognizedPhrase}" — awaiting human confirmation`,
        'warning'
      );
    },
    [identifiedPatient, speakText, getPrompt, addAuditLog]
  );

  // Confirm & Dispatch Family Notification
  const confirmDispatchNotification = useCallback(() => {
    if (!pendingNotification) return;
    const { patient } = pendingNotification;
    const record = {
      id: `NOTIF-${Date.now().toString().slice(-4)}`,
      patientName: patient.name,
      recipients: patient.contacts.map((c) => `${c.name} (${c.relation})`).join(', '),
      hospital: `${patient.hospital.name}, ${patient.hospital.branch}`,
      coords: patient.hospital.coords,
      sentAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      channels: ['SMS Gateway', 'WhatsApp Emergency API', 'Automated Regional Voice Call'],
    };
    setNotificationSentLog((prev) => [record, ...prev]);
    setPendingNotification(null);
    setActiveTab('contacts');
    speakText(getPrompt('notifySent'));
    addAuditLog(
      'Emergency Family Alert Dispatched',
      `Sent to ${record.recipients} with Hospital GPS (${record.coords})`,
      'success'
    );
  }, [pendingNotification, speakText, getPrompt, addAuditLog]);

  // Read Aloud Critical Summary for Active Patient
  const handleReadCriticalSummary = useCallback(() => {
    if (!identifiedPatient) return;
    const text =
      identifiedPatient.speechSummary[language] || identifiedPatient.speechSummary['en-IN'];
    speakText(text);
    addAuditLog('Critical Medical Summary Read Aloud', `Language: ${language}`, 'info');
  }, [identifiedPatient, language, speakText, addAuditLog]);

  // Process Recognized or Typed Voice Commands
  const processVoiceCommand = useCallback(
    (rawInput, bypassNoiseCheck = false) => {
      const cleaned = rawInput.trim();
      if (!cleaned) return;
      setTranscript(cleaned);

      // Simulate roadside siren interference if noise is set to 'siren' and command wasn't manually typed
      if (noiseLevel === 'siren' && !bypassNoiseCheck && Math.random() < 0.35) {
        const repeatMsg = getPrompt('repeatNoise');
        setVoiceErrorBanner(repeatMsg);
        speakText(repeatMsg);
        addAuditLog(
          'Voice Command Unclear (High Ambient Noise)',
          `Captured fragment: "${cleaned}" — Requested repetition`,
          'warning'
        );
        return;
      }

      setVoiceErrorBanner(null);
      const parsed = parseMultilingualCommand(cleaned);
      addAuditLog(
        `Voice Intent Recognized: ${parsed.label}`,
        `Transcript: "${cleaned}" (Confidence: ${Math.round(parsed.confidence * 100)}%)`,
        parsed.intent === 'UNKNOWN' ? 'warning' : 'info'
      );

      switch (parsed.intent) {
        case 'START_ID':
          handleStartIdentification();
          break;
        case 'SCAN_FINGERPRINT':
          triggerBiometricScan('fingerprint', selectedSampleIdx);
          break;
        case 'SCAN_IRIS':
          triggerBiometricScan('iris', selectedSampleIdx);
          break;
        case 'SHOW_HISTORY':
          if (identifiedPatient) {
            setActiveTab('records');
            speakText(getPrompt('showHistory'));
          } else {
            setVoiceErrorBanner('No patient profile loaded yet. Please scan biometrics first.');
          }
          break;
        case 'READ_SUMMARY':
          if (identifiedPatient) {
            handleReadCriticalSummary();
          } else {
            speakText(getPrompt('welcome'));
          }
          break;
        case 'NOTIFY_FAMILY':
          initiateFamilyNotification(cleaned);
          break;
        case 'CONFIRM_NOTIFY':
          if (pendingNotification) {
            confirmDispatchNotification();
          } else {
            speakText('No pending notification to confirm.');
          }
          break;
        case 'CANCEL_ACTION':
          if (pendingNotification) {
            setPendingNotification(null);
            speakText('Notification cancelled.');
          }
          break;
        default: {
          const politeRetry =
            'Sorry, I did not catch a valid command. Try saying "Scan fingerprint", "Show medical history", or "Notify family".';
          setVoiceErrorBanner(politeRetry);
          speakText(politeRetry);
          break;
        }
      }
    },
    [
      noiseLevel,
      getPrompt,
      speakText,
      addAuditLog,
      handleStartIdentification,
      triggerBiometricScan,
      selectedSampleIdx,
      identifiedPatient,
      handleReadCriticalSummary,
      initiateFamilyNotification,
      pendingNotification,
      confirmDispatchNotification,
    ]
  );

  // Browser Web Speech Recognition Setup
  const toggleListening = () => {
    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRecognition) {
      setVoiceErrorBanner(
        'Live browser microphone API is unavailable in this sandbox. Use the simulated voice pills or type a command below!'
      );
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = language;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceErrorBanner(null);
      };

      recognition.onresult = (event) => {
        const spoken = event.results[0][0].transcript;
        setIsListening(false);
        processVoiceCommand(spoken, false);
      };

      recognition.onerror = () => {
        setIsListening(false);
        setVoiceErrorBanner(
          'Microphone input interrupted or blocked. You can tap any simulated voice phrase or type manually.'
        );
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceErrorBanner('Unable to start microphone. Use simulated voice commands below.');
    }
  };

  // Switch Role Handler
  const handleRoleSwitch = (newRole) => {
    setRole(newRole);
    addAuditLog(`Role Switched to ${newRole.toUpperCase()}`, 'RBAC permissions updated', 'info');
    if (newRole === 'patient' && !identifiedPatient) {
      setIdentifiedPatient(SAMPLE_PATIENTS[0]);
      setWorkflowStep('dashboard');
      setActiveTab('overview');
    }
  };

  // Emergency Treat-First Override Toggle
  const toggleEmergencyOverride = () => {
    const next = !emergencyOverride;
    setEmergencyOverride(next);
    if (next) {
      speakText(getPrompt('overrideActive'));
      addAuditLog(
        'EMERGENCY OVERRIDE ACTIVATED',
        'Treat-First Trauma Protocol engaged — zero wait for biometric lock',
        'critical'
      );
    } else {
      addAuditLog('Emergency Override Deactivated', 'Returned to standard RBAC mode', 'info');
    }
  };

  // Reset Demo to Initial State
  const resetEmergencySession = () => {
    setWorkflowStep('idle');
    setIdentifiedPatient(null);
    setPendingNotification(null);
    setTranscript('');
    setVoiceErrorBanner(null);
    setActiveTab('overview');
    speakText('Session cleared. Ready for next emergency response.');
    addAuditLog('Emergency Case Closed / Reset', 'Patient session cleared from terminal', 'info');
  };

  // Quick Simulated Voice Commands (including Hinglish & Tenglish)
  const SIMULATED_PHRASES = [
    { phrase: 'Identify patient', tag: 'EN' },
    { phrase: 'Scan fingerprint', tag: 'EN' },
    { phrase: 'Show medical history', tag: 'EN' },
    { phrase: 'Notify family', tag: 'EN' },
    { phrase: 'Family ko notify karo', tag: 'Hinglish' },
    { phrase: 'Medical history chupinchandi', tag: 'Tenglish' },
    { phrase: 'Read critical allergies', tag: 'EN' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans pb-44">
      {/* =====================================================================
          TOP SAFETY & NAVIGATION BAR
      ===================================================================== */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand Identity */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-md shadow-teal-600/20">
              <HeartPulse className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                  BioRescue
                </h1>
                <span className="px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider bg-teal-50 text-teal-700 border border-teal-200 rounded-full">
                  Voice-First EMS
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Biometric Emergency Identification & Multilingual Trauma Triage
              </p>
            </div>
          </div>

          {/* Role Switcher & Emergency Override */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Role Selector */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
              {[
                { id: 'responder', label: 'Paramedic', icon: Ambulance },
                { id: 'doctor', label: 'Hospital MD', icon: Stethoscope },
                { id: 'patient', label: 'Patient View', icon: UserCheck },
              ].map((item) => {
                const Icon = item.icon;
                const active = role === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleRoleSwitch(item.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      active
                        ? 'bg-white text-teal-700 shadow-sm border border-slate-200/80'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Treat-First Override Button */}
            <button
              onClick={toggleEmergencyOverride}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all border ${
                emergencyOverride
                  ? 'bg-amber-500 text-white border-amber-600 shadow-md shadow-amber-500/25 animate-pulse'
                  : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
              }`}
              title="Ensure clinical care never waits for biometric lookup"
            >
              {emergencyOverride ? <Unlock className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
              <span>{emergencyOverride ? 'TREAT-FIRST ACTIVE' : 'Treat-First Override'}</span>
            </button>
          </div>
        </div>

        {/* Language & Audio Status Strip */}
        <div className="bg-slate-900 text-slate-100 px-4 sm:px-6 py-2">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
            {/* Multilingual Selector */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="flex items-center gap-1 text-slate-400 font-medium mr-1">
                <Globe className="w-3.5 h-3.5 text-teal-400" />
                Voice Language:
              </span>
              {LANGUAGES.filter((l) => l.primary || showAllLanguages || l.code === language).map(
                (lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang.code);
                      addAuditLog(`Voice Language Changed`, `${lang.label} (${lang.code})`, 'info');
                    }}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                      language === lang.code
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {lang.native}
                  </button>
                )
              )}
              <button
                onClick={() => setShowAllLanguages(!showAllLanguages)}
                className="px-2 py-1 rounded-md bg-slate-800 text-teal-300 hover:bg-slate-700 border border-slate-700 flex items-center gap-1"
              >
                <PlusCircle className="w-3 h-3" />
                <span>{showAllLanguages ? 'Less' : '+4 Indian Languages'}</span>
              </button>
            </div>

            {/* Ambient Noise Filter & Mute Toggle */}
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setNoiseLevel((prev) => (prev === 'quiet' ? 'siren' : 'quiet'))
                }
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-medium transition-colors ${
                  noiseLevel === 'siren'
                    ? 'bg-rose-950/90 border-rose-500/60 text-rose-200'
                    : 'bg-slate-800 border-slate-700 text-emerald-300'
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                <span>
                  {noiseLevel === 'siren'
                    ? 'Noise Sim: Ambulance Siren (DSP Active)'
                    : 'Noise Sim: Quiet Cabin'}
                </span>
              </button>

              <button
                onClick={() => setIsMuted(!isMuted)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md border ${
                  isMuted
                    ? 'bg-slate-800 border-slate-600 text-slate-400'
                    : 'bg-teal-900/60 border-teal-500/50 text-teal-200'
                }`}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{isMuted ? 'TTS Muted' : 'TTS Audio On'}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* =====================================================================
          EMERGENCY TREAT-FIRST OVERRIDE BANNER (NEVER DELAY TREATMENT)
      ===================================================================== */}
      {emergencyOverride && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2.5 shadow-md">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>
                CLINICAL PRIORITY PROTOCOL: Do NOT delay airway, hemorrhage control, or resuscitation while awaiting biometric identification. Standard O-Negative emergency pack authorized.
              </span>
            </div>
            <button
              onClick={() => setEmergencyOverride(false)}
              className="px-3 py-1 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800"
            >
              Dismiss Banner
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          LIVE VOICE ASSISTANT CAPTION & WAVEFORM RIBBON
      ===================================================================== */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all ${
                isSpeaking
                  ? 'bg-teal-600 text-white ring-4 ring-teal-100 animate-pulse'
                  : 'bg-slate-100 text-teal-700'
              }`}
            >
              <Volume2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                  BioRescue System Voice Feedback
                </span>
                {isSpeaking && (
                  <span className="inline-flex items-center gap-0.5 h-3">
                    <span className="w-1 h-2 bg-teal-500 rounded-full animate-bounce" />
                    <span className="w-1 h-3 bg-teal-600 rounded-full animate-bounce delay-75" />
                    <span className="w-1 h-2 bg-teal-500 rounded-full animate-bounce delay-150" />
                  </span>
                )}
              </div>
              <p className="text-sm sm:text-base font-medium text-slate-800 mt-0.5">
                “{voiceCaption}”
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            {identifiedPatient && (
              <button
                onClick={handleReadCriticalSummary}
                className="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Read Critical Vitals
              </button>
            )}
            {workflowStep !== 'idle' && (
              <button
                onClick={resetEmergencySession}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                New Case
              </button>
            )}
          </div>
        </div>

        {/* Voice Error / Noise Clarification Alert */}
        {voiceErrorBanner && (
          <div className="mt-3 bg-rose-50 border border-rose-200 text-rose-900 rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>{voiceErrorBanner}</span>
            </div>
            <button
              onClick={() => setVoiceErrorBanner(null)}
              className="text-rose-600 hover:text-rose-800 font-bold text-xs"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* =====================================================================
          MAIN WORKSPACE AREA
      ===================================================================== */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 flex-1">
        {/* -------------------------------------------------------------------
            VIEW A: IDLE / EMERGENCY LAUNCH SCREEN
        ------------------------------------------------------------------- */}
        {workflowStep === 'idle' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Primary Launch Card */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold uppercase tracking-wider mb-4">
                  <Activity className="w-3.5 h-3.5" />
                  Unconscious / Unresponsive Victim Protocol
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  Rapid Biometric Patient Identification & Life-Saving Medical Access
                </h2>
                <p className="text-slate-600 mt-3 text-sm sm:text-base leading-relaxed">
                  Designed for high-stress roadside accidents and trauma bays. Identify unresponsive victims hands-free using voice commands in{' '}
                  <span className="font-semibold text-slate-800">English, Telugu, Hindi</span>, or mixed regional speech, retrieve critical allergies & blood group instantly, and alert family with hospital GPS coordinates.
                </p>

                {/* Primary CTA */}
                <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    onClick={handleStartIdentification}
                    className="px-6 py-4 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-base shadow-lg shadow-teal-600/25 flex items-center justify-center gap-3 transition-all active:scale-[0.99]"
                  >
                    <Fingerprint className="w-6 h-6" />
                    <span>Start Emergency Identification</span>
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  <button
                    onClick={() => triggerBiometricScan('fingerprint', 0)}
                    className="px-5 py-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <Sparkles className="w-4 h-4 text-teal-600" />
                    <span>Instant Demo Load (Arjun Rao)</span>
                  </button>
                </div>
              </div>

              {/* 3-Step Workflow Overview */}
              <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div className="text-xs font-bold text-teal-700 uppercase">Step 01</div>
                  <div className="font-bold text-slate-900 text-sm mt-1">Voice Initiation</div>
                  <p className="text-xs text-slate-500 mt-1">
                    System prompts responder and activates noise-filtered multilingual listening.
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div className="text-xs font-bold text-teal-700 uppercase">Step 02</div>
                  <div className="font-bold text-slate-900 text-sm mt-1">Biometric Match</div>
                  <p className="text-xs text-slate-500 mt-1">
                    Fingerprint or contactless iris scan links to encrypted ABHA / BioRescue ID.
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div className="text-xs font-bold text-teal-700 uppercase">Step 03</div>
                  <div className="font-bold text-slate-900 text-sm mt-1">Audio Readout & Alert</div>
                  <p className="text-xs text-slate-500 mt-1">
                    Reads blood group & allergies aloud; dispatches confirmed GPS alerts to family.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Panel: Security Architecture & Live Audit Log Preview */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-teal-600" />
                    <h3 className="font-bold text-slate-900 text-base">
                      Zero-Trust Clinical Governance
                    </h3>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                    HIPAA / DISHA Ready
                  </span>
                </div>

                <ul className="space-y-3 text-xs sm:text-sm text-slate-600">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-800">Role-Based Views:</strong> Paramedics see immediate trauma vitals; Hospital Doctors access full surgical history; Patients manage consent.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-800">Human-in-the-Loop Confirmation:</strong> Sensitive family alerts always display recognized words and require confirmation.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-800">Immutable Audit Trail:</strong> Every biometric scan and record lookup is cryptographically logged.
                    </span>
                  </li>
                </ul>
              </div>

              {/* Mini Audit Log */}
              <div className="mt-6 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase mb-2">
                  <span>Recent Security Audit Events</span>
                  <span>{auditLogs.length} entries</span>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {auditLogs.slice(0, 4).map((log) => (
                    <div
                      key={log.id}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs"
                    >
                      <div className="flex items-center justify-between font-semibold text-slate-800">
                        <span>{log.action}</span>
                        <span className="text-[11px] text-slate-400 font-mono">{log.time}</span>
                      </div>
                      <div className="text-slate-500 text-[11px] mt-0.5">{log.detail}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------------
            VIEW B: BIOMETRIC VERIFICATION SCANNER STEP
        ------------------------------------------------------------------- */}
        {workflowStep === 'biometric' && (
          <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-600">
                  Step 2 of 3 • Biometric Identity Resolution
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
                  Verify Victim Biometrics (Simulated Prototype)
                </h2>
              </div>

              {/* Modality Switch */}
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button
                  onClick={() => setBiometricMode('fingerprint')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    biometricMode === 'fingerprint'
                      ? 'bg-white text-teal-700 shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  <Fingerprint className="w-4 h-4" />
                  Fingerprint Sensor
                </button>
                <button
                  onClick={() => setBiometricMode('iris')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    biometricMode === 'iris'
                      ? 'bg-white text-teal-700 shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  <Eye className="w-4 h-4" />
                  Contactless Iris Scan
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 items-center">
              {/* Interactive Scanner Visual */}
              <div className="bg-slate-950 text-white rounded-2xl p-6 flex flex-col items-center justify-center text-center relative overflow-hidden min-h-[270px]">
                <div
                  className={`w-28 h-28 rounded-full border-2 flex items-center justify-center transition-all ${
                    isScanning
                      ? 'border-teal-400 bg-teal-500/10 shadow-[0_0_35px_rgba(20,184,166,0.45)] scale-105'
                      : 'border-slate-700 bg-slate-900'
                  }`}
                >
                  {biometricMode === 'fingerprint' ? (
                    <Fingerprint
                      className={`w-16 h-16 ${
                        isScanning ? 'text-teal-400 animate-pulse' : 'text-slate-400'
                      }`}
                    />
                  ) : (
                    <Eye
                      className={`w-16 h-16 ${
                        isScanning ? 'text-teal-400 animate-pulse' : 'text-slate-400'
                      }`}
                    />
                  )}
                </div>

                <div className="mt-4 font-bold text-base">
                  {isScanning
                    ? `Scanning ${biometricMode === 'fingerprint' ? 'Dermal Ridges' : 'Iris Pattern'}... ${scanProgress}%`
                    : `Ready for ${biometricMode === 'fingerprint' ? 'Fingerprint' : 'Iris'} Capture`}
                </div>
                <p className="text-xs text-slate-400 mt-1 max-w-xs">
                  {biometricMode === 'fingerprint'
                    ? 'Place victim’s index or thumb on portable optical sensor.'
                    : 'Hold scanner 15 cm from victim’s eye—works even when unconscious.'}
                </p>

                {/* Progress Bar */}
                <div className="w-full max-w-xs bg-slate-800 h-2 rounded-full mt-4 overflow-hidden">
                  <div
                    className="bg-teal-400 h-full transition-all duration-200"
                    style={{ width: `${scanProgress}%` }}
                  />
                </div>

                <button
                  onClick={() => triggerBiometricScan(biometricMode, selectedSampleIdx)}
                  disabled={isScanning}
                  className="mt-5 px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 disabled:opacity-50 text-slate-950 font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  {isScanning ? 'Matching Encrypted Hash...' : `Simulate ${biometricMode} Scan`}
                </button>
              </div>

              {/* Simulated Victim Profile Selector */}
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Select Sample Victim Profile to Simulate Match:
                </div>
                {SAMPLE_PATIENTS.map((p, idx) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedSampleIdx(idx)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between ${
                      selectedSampleIdx === idx
                        ? 'bg-teal-50/70 border-teal-500 ring-2 ring-teal-500/20'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{p.name}</span>
                        <span className="text-xs text-slate-500">
                          ({p.age}y, {p.gender})
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 mt-1">
                        Allergies: <span className="font-semibold text-rose-700">{p.allergies[0]}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Conditions: {p.conditions.join(', ')}
                      </div>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-extrabold text-sm shrink-0">
                      {p.bloodGroup}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------------
            VIEW C: IDENTIFIED PATIENT EMERGENCY MEDICAL DASHBOARD
        ------------------------------------------------------------------- */}
        {workflowStep === 'dashboard' && identifiedPatient && (
          <div className="space-y-5">
            {/* CRITICAL TRAUMA ALERT BANNER */}
            <div className="bg-white border-2 border-rose-500/80 rounded-3xl p-5 sm:p-6 shadow-md">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-start sm:items-center gap-4">
                  {/* Blood Group Badge */}
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-rose-600 text-white flex flex-col items-center justify-center shrink-0 shadow-lg shadow-rose-600/25">
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-90">
                      Blood
                    </span>
                    <span className="text-2xl sm:text-3xl font-black leading-none mt-0.5">
                      {identifiedPatient.bloodGroup}
                    </span>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Biometric Match 99.7%
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">
                        {identifiedPatient.rhAlert}
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                      {identifiedPatient.name}{' '}
                      <span className="text-base sm:text-lg font-medium text-slate-500">
                        • {identifiedPatient.age} yrs • {identifiedPatient.gender}
                      </span>
                    </h2>
                    <div className="text-xs text-slate-500 mt-0.5 font-mono">
                      BioRescue ID: {identifiedPatient.id} • ABHA Health ID: {identifiedPatient.abhaId}
                    </div>
                  </div>
                </div>

                {/* Primary Dashboard Action Buttons */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={handleReadCriticalSummary}
                    className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-sm transition-colors"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Read Aloud Summary</span>
                  </button>

                  <button
                    onClick={() => initiateFamilyNotification('Notify family (Dashboard Action)')}
                    className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-sm transition-colors"
                  >
                    <Bell className="w-4 h-4" />
                    <span>Notify Family</span>
                  </button>
                </div>
              </div>

              {/* 3-Column Critical Clinical Flags */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                {/* Severe Allergies */}
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200">
                  <div className="flex items-center gap-1.5 text-rose-800 font-extrabold text-xs uppercase tracking-wider">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <span>Severe Allergies (Do Not Administer)</span>
                  </div>
                  <ul className="mt-2 space-y-1">
                    {identifiedPatient.allergies.map((allergy, i) => (
                      <li key={i} className="text-sm font-bold text-rose-950 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
                        {allergy}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Active Conditions */}
                <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200">
                  <div className="flex items-center gap-1.5 text-amber-900 font-extrabold text-xs uppercase tracking-wider">
                    <Activity className="w-4 h-4 text-amber-600" />
                    <span>Existing Medical Conditions</span>
                  </div>
                  <ul className="mt-2 space-y-1">
                    {identifiedPatient.conditions.map((cond, i) => (
                      <li key={i} className="text-sm font-bold text-slate-900 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
                        {cond}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Current Medications */}
                <div className="p-4 rounded-2xl bg-sky-50/80 border border-sky-200">
                  <div className="flex items-center gap-1.5 text-sky-900 font-extrabold text-xs uppercase tracking-wider">
                    <HeartPulse className="w-4 h-4 text-sky-600" />
                    <span>Active Medications</span>
                  </div>
                  <ul className="mt-2 space-y-1">
                    {identifiedPatient.medications.map((med, i) => (
                      <li key={i} className="text-xs sm:text-sm font-semibold text-slate-900">
                        • {med.name}{' '}
                        <span className="text-slate-500 font-normal">({med.dosage})</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Paramedic / Trauma Bay Clinical Pearl */}
              <div className="mt-4 p-3.5 rounded-xl bg-slate-900 text-slate-100 text-xs sm:text-sm flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-amber-300 uppercase text-xs mr-2">
                    Trauma Protocol Alert:
                  </span>
                  <span>{identifiedPatient.criticalNote}</span>
                </div>
              </div>
            </div>

            {/* NAVIGATION TABS FOR DETAILED SECTIONS */}
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
              {[
                { id: 'overview', label: 'Hospital & Triage Overview', icon: MapPin },
                { id: 'records', label: 'Medical Records & History', icon: FileText },
                { id: 'contacts', label: 'Emergency Contacts & Alerts', icon: Users },
                { id: 'audit', label: `Security Audit Logs (${auditLogs.length})`, icon: Lock },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      active
                        ? 'bg-teal-600 text-white shadow-sm'
                        : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* TAB 1: HOSPITAL & TRIAGE OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Destination Hospital Card */}
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 text-teal-700 font-bold text-xs uppercase tracking-wider">
                      <MapPin className="w-4 h-4" />
                      <span>Receiving Trauma Center & Live Routing</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 text-xs font-bold border border-teal-200">
                      {identifiedPatient.hospital.distance}
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold text-slate-900">
                    {identifiedPatient.hospital.name}
                  </h3>
                  <p className="text-sm text-slate-600">{identifiedPatient.hospital.branch}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                      <div className="text-[11px] font-bold text-slate-400 uppercase">
                        Assigned Trauma Bay
                      </div>
                      <div className="text-sm font-bold text-slate-900 mt-0.5">
                        {identifiedPatient.hospital.traumaBay}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                      <div className="text-[11px] font-bold text-slate-400 uppercase">
                        GPS Telemetry Coordinates
                      </div>
                      <div className="text-sm font-mono font-semibold text-slate-800 mt-0.5">
                        {identifiedPatient.hospital.coords}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      Organ Donor Status:{' '}
                      <strong className="text-slate-800">
                        {identifiedPatient.organDonor ? 'Registered Donor' : 'Not Registered'}
                      </strong>
                    </span>
                    <span>
                      Advance Directive:{' '}
                      <strong className="text-emerald-700">{identifiedPatient.dnrStatus}</strong>
                    </span>
                  </div>
                </div>

                {/* Quick Emergency Contacts Preview */}
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Registered Next-of-Kin
                      </span>
                      <button
                        onClick={() => setActiveTab('contacts')}
                        className="text-xs font-bold text-teal-600 hover:underline"
                      >
                        Manage Alerts →
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {identifiedPatient.contacts.map((c, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between"
                        >
                          <div>
                            <div className="font-bold text-sm text-slate-900">
                              {c.name}{' '}
                              <span className="text-xs font-normal text-slate-500">
                                ({c.relation})
                              </span>
                            </div>
                            <div className="text-xs text-slate-600 font-mono mt-0.5">{c.phone}</div>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-semibold text-slate-600">
                            {c.preferredLang}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => initiateFamilyNotification('Notify family')}
                    className="mt-4 w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    <span>Dispatch Emergency Family Alert</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 2: MEDICAL RECORDS & HISTORY */}
            {activeTab === 'records' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      Longitudinal Medical Record & Baseline Vitals
                    </h3>
                    <p className="text-xs text-slate-500">
                      Viewing permission:{' '}
                      <strong className="uppercase text-teal-700">{role}</strong> • Last synced:{' '}
                      {identifiedPatient.vitalsBaseline.lastUpdated}
                    </p>
                  </div>
                  {role === 'patient' && (
                    <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-bold">
                      Patient Self-View: Emergency Sharing Enabled
                    </span>
                  )}
                </div>

                {/* Baseline Vitals Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Baseline BP', val: identifiedPatient.vitalsBaseline.bp },
                    { label: 'Resting Heart Rate', val: identifiedPatient.vitalsBaseline.hr },
                    { label: 'Baseline SpO2', val: identifiedPatient.vitalsBaseline.spo2 },
                    { label: 'Recorded Weight', val: identifiedPatient.vitalsBaseline.weight },
                  ].map((v, i) => (
                    <div key={i} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-xs text-slate-500 font-medium">{v.label}</div>
                      <div className="text-lg font-extrabold text-slate-900 mt-1">{v.val}</div>
                    </div>
                  ))}
                </div>

                {/* Prescriptions Table */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Active Prescription Regimen
                  </h4>
                  <div className="overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-4">Medication</th>
                          <th className="py-2.5 px-4">Dosage</th>
                          <th className="py-2.5 px-4">Schedule</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {identifiedPatient.medications.map((m, idx) => (
                          <tr key={idx}>
                            <td className="py-2.5 px-4 font-bold text-slate-900">{m.name}</td>
                            <td className="py-2.5 px-4 text-slate-700">{m.dosage}</td>
                            <td className="py-2.5 px-4 text-slate-500">{m.frequency}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Surgical History */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Past Surgical & Hospitalization History
                  </h4>
                  {role === 'responder' && !emergencyOverride ? (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <span className="text-amber-900 font-medium">
                        Detailed surgical notes are restricted to Hospital Doctors unless Emergency Override is active.
                      </span>
                      <button
                        onClick={() => handleRoleSwitch('doctor')}
                        className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-bold"
                      >
                        Switch to Hospital MD View
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {identifiedPatient.surgicalHistory.map((s, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs sm:text-sm"
                        >
                          <div>
                            <span className="font-bold text-slate-900">{s.procedure}</span>
                            <div className="text-slate-500 text-xs mt-0.5">{s.hospital}</div>
                          </div>
                          <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-mono font-bold text-slate-700">
                            {s.year}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: EMERGENCY CONTACTS & FAMILY NOTIFICATIONS */}
            {activeTab === 'contacts' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-base font-bold text-slate-900 mb-3">
                    Registered Emergency Contacts
                  </h3>
                  <div className="space-y-3">
                    {identifiedPatient.contacts.map((contact, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{contact.name}</span>
                            <span className="px-2 py-0.5 rounded bg-teal-100 text-teal-800 text-[11px] font-bold">
                              {contact.priority}
                            </span>
                          </div>
                          <div className="text-xs text-slate-600 mt-0.5">
                            Relation: <strong>{contact.relation}</strong> • Speaks:{' '}
                            {contact.preferredLang}
                          </div>
                          <div className="text-xs font-mono text-slate-700 mt-1 flex items-center gap-1.5">
                            <PhoneCall className="w-3.5 h-3.5 text-teal-600" />
                            {contact.phone}
                          </div>
                        </div>

                        <button
                          onClick={() =>
                            initiateFamilyNotification(`Notify ${contact.name} (${contact.relation})`)
                          }
                          className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shrink-0"
                        >
                          <Bell className="w-3.5 h-3.5" />
                          Send Alert
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dispatched Notification Delivery Status */}
                <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-base font-bold text-slate-900 mb-3">
                    Family Alert Dispatch Log & Delivery Telemetry
                  </h3>
                  {notificationSentLog.length === 0 ? (
                    <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center text-xs sm:text-sm text-slate-500">
                      No alerts dispatched yet for this incident. Say{' '}
                      <strong className="text-slate-800">“Notify family”</strong> or click Send Alert to trigger confirmed SMS, WhatsApp & Automated Voice Call.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {notificationSentLog.map((item) => (
                        <div
                          key={item.id}
                          className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs"
                        >
                          <div className="flex items-center justify-between font-bold text-emerald-900">
                            <span className="flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              Alert Delivered ({item.id})
                            </span>
                            <span className="font-mono">{item.sentAt}</span>
                          </div>
                          <div className="mt-1.5 text-slate-800">
                            <strong>Recipients:</strong> {item.recipients}
                          </div>
                          <div className="mt-0.5 text-slate-700">
                            <strong>Hospital & GPS:</strong> {item.hospital} ({item.coords})
                          </div>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {item.channels.map((ch, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded bg-white border border-emerald-200 text-[11px] font-semibold text-emerald-800"
                              >
                                ✓ {ch}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: FULL SECURITY AUDIT LOGS */}
            {activeTab === 'audit' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Immutable Access & Voice Command Audit Trail
                    </h3>
                    <p className="text-xs text-slate-500">
                      Every biometric match, voice intent, and family notification is recorded for compliance.
                    </p>
                  </div>
                </div>
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {auditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-slate-400">{log.id}</span>
                          <span className="font-bold text-slate-900">{log.action}</span>
                        </div>
                        <div className="text-slate-600 mt-0.5">{log.detail}</div>
                      </div>
                      <div className="text-left sm:text-right shrink-0">
                        <div className="font-semibold text-teal-700">{log.actor}</div>
                        <div className="font-mono text-slate-400">{log.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* =====================================================================
          SENSITIVE ACTION CONFIRMATION MODAL (HUMAN-IN-THE-LOOP SAFEGUARD)
      ===================================================================== */}
      {pendingNotification && (
        <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-11 h-11 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center">
                <Bell className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600">
                  Sensitive Action Safeguard
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Confirm Emergency Family Notification
                </h3>
              </div>
            </div>

            {/* Recognized Words Display */}
            <div className="mt-4 p-3 rounded-xl bg-slate-100 border border-slate-200 text-xs">
              <span className="text-slate-500 font-semibold">Recognized Command: </span>
              <span className="font-mono font-bold text-slate-900">
                “{pendingNotification.recognizedPhrase}”
              </span>
            </div>

            {/* Message Preview */}
            <div className="mt-3 p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs sm:text-sm text-slate-800 space-y-1.5">
              <div className="font-bold text-amber-950">Outgoing Alert Preview:</div>
              <p>
                “URGENT MEDICAL ALERT: <strong>{pendingNotification.patient.name}</strong> has been admitted to{' '}
                <strong>
                  {pendingNotification.patient.hospital.name} ({pendingNotification.patient.hospital.branch})
                </strong>
                . Live GPS: {pendingNotification.patient.hospital.coords}. Please proceed immediately.”
              </p>
              <div className="text-xs text-slate-600 pt-1">
                Recipients:{' '}
                <strong>
                  {pendingNotification.patient.contacts.map((c) => c.name).join(', ')}
                </strong>
              </div>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
              <button
                onClick={() => setPendingNotification(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5"
              >
                <XCircle className="w-4 h-4" />
                Cancel
              </button>
              <button
                onClick={confirmDispatchNotification}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-lg shadow-rose-600/25"
              >
                <CheckCircle2 className="w-4 h-4" />
                Confirm & Send Alert
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          PERSISTENT BOTTOM VOICE ASSISTANT DOCK & FALLBACK INPUT
      ===================================================================== */}
      <footer className="fixed bottom-0 inset-x-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 text-white shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
          {/* Simulated Voice Command Pills (For Testing Accents & Code-Mixing) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-2 border-b border-slate-800 no-scrollbar">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 shrink-0 mr-1">
              Simulate Voice:
            </span>
            {SIMULATED_PHRASES.map((item, idx) => (
              <button
                key={idx}
                onClick={() => processVoiceCommand(item.phrase, false)}
                className="shrink-0 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-teal-700 text-slate-200 hover:text-white border border-slate-700 text-xs font-medium transition-colors flex items-center gap-1.5"
              >
                <span>“{item.phrase}”</span>
                <span className="text-[10px] px-1 rounded bg-slate-700 text-teal-300">
                  {item.tag}
                </span>
              </button>
            ))}
          </div>

          {/* Main Microphone + Live Transcript + Manual Fallback Input */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {/* Mic Trigger */}
            <button
              onClick={toggleListening}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shrink-0 transition-all ${
                isListening
                  ? 'bg-rose-600 text-white ring-4 ring-rose-500/30 animate-pulse'
                  : 'bg-teal-500 hover:bg-teal-400 text-slate-950'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{isListening ? 'Listening... (Tap Stop)' : 'Speak Command'}</span>
            </button>

            {/* Recognized Words Display */}
            <div className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 flex items-center justify-between gap-2 min-h-[40px]">
              <div className="flex items-center gap-2 text-xs truncate">
                <Terminal className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                <span className="text-slate-400 shrink-0">Recognized:</span>
                <span className="font-mono text-teal-300 truncate">
                  {transcript || 'Awaiting voice or text command...'}
                </span>
              </div>
              {noiseLevel === 'siren' && (
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800 shrink-0">
                  Noise Filter Active
                </span>
              )}
            </div>

            {/* Manual Fallback Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!manualCommand.trim()) return;
                processVoiceCommand(manualCommand, true);
                setManualCommand('');
              }}
              className="flex items-center gap-1.5 sm:w-72"
            >
              <input
                type="text"
                value={manualCommand}
                onChange={(e) => setManualCommand(e.target.value)}
                placeholder="Manual backup command..."
                className="w-full bg-slate-800 border border-slate-700 focus:border-teal-400 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-400 outline-none"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold shrink-0"
              >
                Run
              </button>
            </form>
          </div>
        </div>
      </footer>
    </div>
  );
}