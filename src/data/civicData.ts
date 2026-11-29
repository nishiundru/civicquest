import {
  BadgeItem,
  CitizenProfile,
  CollaborativeDrive,
  LanguageOption,
  Mission,
  NeighbourhoodWard,
} from '../types/civic';

export const LANGUAGES: LanguageOption[] = [
  {
    code: 'en-IN',
    nativeName: 'English',
    englishName: 'English (India)',
    greeting: 'Namaste Ananya. Ready for today’s civic action in Indiranagar?',
    voicePromptHint: 'Ask for a waste, water, or park mission — or report a completed civic action.',
    sampleCommands: [
      {
        label: 'Water mission near me',
        spokenText: 'Give me a quick water conservation mission for my apartment block.',
        intentHint: 'water',
      },
      {
        label: 'Log waste segregation',
        spokenText: 'I sorted our wet and dry household waste before morning collection.',
        intentHint: 'waste',
      },
      {
        label: 'Check my ward rank',
        spokenText: 'What is my current streak and Ward 14 leaderboard position?',
        intentHint: 'status',
      },
    ],
    replyTemplates: {
      wasteMission:
        'Great choice. Try "Wet & Dry Segregation Audit" — sort organic kitchen waste and dry recyclables at home for 120 XP and 2.5 kg waste diverted.',
      waterMission:
        'Recommended for Indiranagar today: "Public Tap & Valve Leak Check" — inspect shared taps in your lane and shut or report drips for 150 XP.',
      publicSpaceMission:
        'Let’s restore our shared spaces: "Bus Shelter & Bench Clean-Up" — clear litter around your nearest stop and capture a verified photo for 180 XP.',
      energyMission:
        'Try "Daylight Corridor Switch-Off" — turn off unnecessary daytime corridor lights in your housing block for 90 XP.',
      statusSummary:
        'You have {xp} XP, a {streak}-day civic streak, and Indiranagar Ward 14 is currently Rank #{rank} across participating neighbourhoods.',
      fallback:
        'I heard you clearly. You can ask me for a waste, water, or public-space mission, or check your ward ranking anytime.',
    },
  },
  {
    code: 'hi-IN',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    greeting: 'नमस्ते अनन्या। आज इंदिरानगर में कौन-सा नागरिक मिशन पूरा करें?',
    voicePromptHint: 'बोलकर कचरा प्रबंधन, जल संरक्षण या पार्क सफाई का मिशन मांगें।',
    sampleCommands: [
      {
        label: 'जल संरक्षण मिशन',
        spokenText: 'मेरे मोहल्ले के लिए पानी बचाने का एक आसान मिशन बताओ।',
        intentHint: 'water',
      },
      {
        label: 'गीला-सूखा कचरा अलग किया',
        spokenText: 'मैंने आज घर का गीला और सूखा कचरा अलग डिब्बों में डाला।',
        intentHint: 'waste',
      },
      {
        label: 'मेरा स्कोर और स्ट्रीक',
        spokenText: 'मेरा अभी का एक्सपी स्कोर और वार्ड रैंक क्या है?',
        intentHint: 'status',
      },
    ],
    replyTemplates: {
      wasteMission:
        'बहुत बढ़िया! आज का मिशन: "गीला और सूखा कचरा पृथक्करण" — अलग डिब्बों की फोटो अपलोड करें और 120 XP पाएं।',
      waterMission:
        'इंदिरानगर के लिए सुझाव: "सार्वजनिक नल और लीकेज जांच" — टपकते नल को बंद या रिपोर्ट करें और 150 XP जीतें।',
      publicSpaceMission:
        'आइए मोहल्ले को संवारें: "पार्क बेंच और फुटपाथ सफाई" — अपने नजदीकी पार्क में कचरा हटाकर फोटो साझा करें (180 XP)।',
      energyMission:
        'दिन के उजाले में कॉरिडोर की अनावश्यक लाइटें बंद करें — "डेलाइट एनर्जी सेवर" मिशन से 90 XP पाएं।',
      statusSummary:
        'आपका कुल स्कोर {xp} XP है, लगातार {streak} दिन की स्ट्रीक चल रही है, और आपका वार्ड #{rank} स्थान पर है।',
      fallback:
        'धन्यवाद! आप कचरा, पानी, या सार्वजनिक स्थान से जुड़ा कोई भी मिशन बोलकर चुन सकते हैं।',
    },
  },
  {
    code: 'ta-IN',
    nativeName: 'தமிழ்',
    englishName: 'Tamil',
    greeting: 'வணக்கம் அனன்யா. இன்று உங்கள் பகுதியில் ஒரு குடிமைப் பணியைத் தொடங்கலாமா?',
    voicePromptHint: 'குப்பை பிரிப்பு, நீர் சேமிப்பு அல்லது பூங்கா பராமரிப்பு பணியைப் பேசித் தேர்ந்தெடுக்கவும்.',
    sampleCommands: [
      {
        label: 'நீர் சேமிப்பு பணி',
        spokenText: 'எங்கள் தெருவில் தண்ணீர் சேமிக்க ஒரு குடிமைப் பணி கொடுங்கள்.',
        intentHint: 'water',
      },
      {
        label: 'மக்கும் குப்பை பிரித்தேன்',
        spokenText: 'இன்று காலை மக்கும் மற்றும் மக்காத குப்பைகளைத் தனித்தனியாகப் பிரித்தேன்.',
        intentHint: 'waste',
      },
      {
        label: 'எனது மதிப்பெண் நிலவரம்',
        spokenText: 'எனது தற்போதைய XP புள்ளிகள் மற்றும் வார்டு தரவரிசை என்ன?',
        intentHint: 'status',
      },
    ],
    replyTemplates: {
      wasteMission:
        'மிகச் சிறப்பு! "மக்கும் மற்றும் மக்காத குப்பை பிரிப்பு" பணியைத் தேர்ந்தெடுத்து சான்று புகைப்படம் பதிவிடவும் — 120 XP கிடைக்கும்.',
      waterMission:
        'இன்றைய பரிந்துரை: "பொதுக் குழாய் கசிவு சோதனை" — சொட்டும் குழாய்களைச் சரிசெய்து 150 XP மற்றும் 60 லிட்டர் நீர் சேமிப்பைப் பெறுங்கள்.',
      publicSpaceMission:
        'பகிர்ந்த இடங்களைக் காப்போம்: "பேருந்து நிறுத்தம் மற்றும் இருக்கை தூய்மை" — 180 XP பெற புகைப்படம் பதிவேற்றவும்.',
      energyMission:
        'பகல் நேரத்தில் தேவையற்ற நடைபாதை விளக்குகளை அணைத்து 90 XP பெறுங்கள்.',
      statusSummary:
        'உங்களிடம் {xp} XP, {streak} நாள் தொடர்ச்சி உள்ளது; உங்கள் வார்டு #{rank} இடத்தில் உள்ளது.',
      fallback:
        'உங்கள் குரல் பதிவு செய்யப்பட்டது. குப்பை, நீர் அல்லது பொது இடப் பணிகளைக் கேட்கலாம்.',
    },
  },
  {
    code: 'te-IN',
    nativeName: 'తెలుగు',
    englishName: 'Telugu',
    greeting: 'నమస్తే అనన్య. ఈరోజు మీ కాలనీలో ఒక మంచి పౌర బాధ్యత మిషన్ చేద్దామా?',
    voicePromptHint: 'చెత్త వేరుచేయడం, నీటి పొదుపు లేదా పార్కు శుభ్రత మిషన్ గురించి అడగండి.',
    sampleCommands: [
      {
        label: 'నీటి పొదుపు మిషన్',
        spokenText: 'మా అపార్ట్‌మెంట్ వద్ద నీటిని ఆదా చేసే మిషన్ చెప్పండి.',
        intentHint: 'water',
      },
      {
        label: 'తడి పొడి చెత్త వేరు చేశాను',
        spokenText: 'నేను ఈరోజు తడి చెత్త మరియు పొడి చెత్తను వేరుగా ఉంచాను.',
        intentHint: 'waste',
      },
      {
        label: 'నా స్కోర్ మరియు ర్యాంక్',
        spokenText: 'నా ప్రస్తుత XP స్కోర్ మరియు వార్డ్ ర్యాంక్ ఎంత?',
        intentHint: 'status',
      },
    ],
    replyTemplates: {
      wasteMission:
        'అద్భుతం! "తడి & పొడి చెత్త వేర్పాటు" మిషన్ పూర్తి చేసి ఫోటో అప్‌లోడ్ చేయండి — 120 XP లభిస్తుంది.',
      waterMission:
        'ఈరోజు సూచన: "పబ్లిక్ ట్యాప్ లీకేజీ తనిఖీ" — కారుతున్న కుళాయిలను సరిచేసి 150 XP గెలుచుకోండి.',
      publicSpaceMission:
        'మన పరిసరాలను శుభ్రంగా ఉంచుదాం: "పార్క్ బెంచ్ & ఫుట్‌పాత్ శుభ్రత" — 180 XP కోసం ఫోటో జతచేయండి.',
      energyMission:
        'పగటిపూట అనవసరమైన కారిడార్ లైట్లను ఆపి 90 XP సంపాదించండి.',
      statusSummary:
        'మీరు {xp} XP, {streak} రోజుల స్ట్రీక్ సాధించారు. మీ వార్డ్ ప్రస్తుతం #{rank} స్థానంలో ఉంది.',
      fallback:
        'మీరు చెప్పింది అర్థమైంది. చెత్త, నీరు లేదా పబ్లిక్ పార్క్ మిషన్ అడగండి.',
    },
  },
  {
    code: 'kn-IN',
    nativeName: 'ಕನ್ನಡ',
    englishName: 'Kannada',
    greeting: 'ನಮಸ್ಕಾರ ಅನನ್ಯ. ಇಂದು ಇಂದಿರಾನಗರದಲ್ಲಿ ಯಾವ ನಾಗರಿಕ ಸೇವಾ ಮಿಷನ್ ಮಾಡೋಣ?',
    voicePromptHint: 'ಕಸ ವಿಂಗಡಣೆ, ನೀರು ಉಳಿತಾಯ ಅಥವಾ ಉದ್ಯಾನವನ ಸ್ವಚ್ಛತೆ ಮಿಷನ್ ಕೇಳಿ.',
    sampleCommands: [
      {
        label: 'ನೀರು ಉಳಿತಾಯ ಮಿಷನ್',
        spokenText: 'ನಮ್ಮ ಬಡಾವಣೆಯಲ್ಲಿ ನೀರು ಉಳಿಸುವ ಒಂದು ಮಿಷನ್ ಕೊಡಿ.',
        intentHint: 'water',
      },
      {
        label: 'ಹಸಿ ಮತ್ತು ಒಣ ಕಸ ವಿಂಗಡಣೆ',
        spokenText: 'ಇಂದು ಬೆಳಗ್ಗೆ ಮನೆಯ ಹಸಿ ಮತ್ತು ಒಣ ಕಸವನ್ನು ಬೇರ್ಪಡಿಸಿದ್ದೇನೆ.',
        intentHint: 'waste',
      },
      {
        label: 'ನನ್ನ XP ಮತ್ತು ವಾರ್ಡ್ ಶ್ರೇಣಿ',
        spokenText: 'ನನ್ನ ಪ್ರಸ್ತುತ XP ಅಂಕಗಳು ಮತ್ತು ವಾರ್ಡ್ 14 ಶ್ರೇಣಿ ಎಷ್ಟು?',
        intentHint: 'status',
      },
    ],
    replyTemplates: {
      wasteMission:
        'ಉತ್ತಮ ಕೆಲಸ! "ಹಸಿ ಮತ್ತು ಒಣ ಕಸ ವಿಂಗಡಣೆ" ಮಿಷನ್ ಪೂರ್ಣಗೊಳಿಸಿ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ — 120 XP ಸಿಗುತ್ತದೆ.',
      waterMission:
        'ಇಂದಿನ ಸಲಹೆ: "ಸಾರ್ವಜನಿಕ ನಲ್ಲಿ ಸೋರಿಕೆ ತಪಾಸಣೆ" — ನೀರು ಪೋಲಾಗುವುದನ್ನು ತಡೆದು 150 XP ಪಡೆಯಿರಿ.',
      publicSpaceMission:
        'ನಮ್ಮ ಉದ್ಯಾನವನ್ನು ಉಳಿಸೋಣ: "ಬಸ್ ನಿಲ್ದಾಣ ಮತ್ತು ಬೆಂಚ್ ಸ್ವಚ್ಛತೆ" — 180 XP ಪಡೆಯಲು ಫೋಟೋ ಸಲ್ಲಿಸಿ.',
      energyMission:
        'ಹಗಲಿನಲ್ಲಿ ಅನಗತ್ಯ ಕಾರಿಡಾರ್ ದೀಪಗಳನ್ನು ಆಫ್ ಮಾಡಿ 90 XP ಗಳಿಸಿ.',
      statusSummary:
        'ನಿಮ್ಮ ಬಳಿ {xp} XP ಮತ್ತು {streak} ದಿನಗಳ ಸ್ಟ್ರೀಕ್ ಇದೆ. ನಿಮ್ಮ ವಾರ್ಡ್ #{rank} ಸ್ಥಾನದಲ್ಲಿದೆ.',
      fallback:
        'ನಿಮ್ಮ ಧ್ವನಿ ದಾಖಲಾಗಿದೆ. ಕಸ, ನೀರು ಅಥವಾ ಉದ್ಯಾನ ಮಿಷನ್ ಬಗ್ಗೆ ಕೇಳಬಹುದು.',
    },
  },
  {
    code: 'bn-IN',
    nativeName: 'বাংলা',
    englishName: 'Bengali',
    greeting: 'নমস্কার অনন্যা। আজ আপনার পাড়ায় কোন নাগরিক মিশন শুরু করবেন?',
    voicePromptHint: 'বর্জ্য পৃথকীকরণ, জল সংরক্ষণ বা পার্ক পরিষ্কারের মিশন বলুন।',
    sampleCommands: [
      {
        label: 'জল সংরক্ষণ মিশন',
        spokenText: 'আমাদের পাড়ার জন্য জল বাঁচানোর একটি মিশন দিন।',
        intentHint: 'water',
      },
      {
        label: 'পচনশীল ও শুকনো বর্জ্য আলাদা',
        spokenText: 'আজ সকালে বাড়ির পচনশীল ও শুকনো বর্জ্য আলাদা করেছি।',
        intentHint: 'waste',
      },
      {
        label: 'আমার স্ট্রিক ও র‍্যাংক',
        spokenText: 'আমার বর্তমান XP ও ওয়ার্ড র‍্যাংক কত?',
        intentHint: 'status',
      },
    ],
    replyTemplates: {
      wasteMission:
        'দারুণ! "ভেজা ও শুকনো বর্জ্য পৃথকীকরণ" মিশনের ছবি জমা দিন এবং ১২০ XP জিতুন।',
      waterMission:
        'আজকের প্রস্তাবিত মিশন: "পাবলিক ট্যাপ ও লিকেজ পরীক্ষা" — ১৫০ XP ও ৬০ লিটার জল বাঁচান।',
      publicSpaceMission:
        'পাড়ার পরিবেশ সুন্দর রাখুন: "পার্ক বেঞ্চ ও ফুটপাত পরিচ্ছন্নতা" — ১৮০ XP এর জন্য ছবি আপলোড করুন।',
      energyMission:
        'দিনের আলোয় অপ্রয়োজনীয় করিডোরের আলো বন্ধ করে ৯০ XP পান।',
      statusSummary:
        'আপনার {xp} XP এবং {streak} দিনের স্ট্রিক রয়েছে। আপনার ওয়ার্ড বর্তমানে #{rank} স্থানে আছে।',
      fallback:
        'আপনার কথা শোনা হয়েছে। বর্জ্য, জল বা পার্ক পরিচ্ছন্নতার মিশন চাইতে পারেন।',
    },
  },
  {
    code: 'mr-IN',
    nativeName: 'मराठी',
    englishName: 'Marathi',
    greeting: 'नमस्कार अनन्या. आज तुमच्या परिसरात कोणते नागरी मिशन पूर्ण करायचे?',
    voicePromptHint: 'ओला-सुका कचरा, पाणी बचत किंवा उद्यान स्वच्छता मिशन बोलून निवडा.',
    sampleCommands: [
      {
        label: 'पाणी बचत मिशन',
        spokenText: 'माझ्या सोसायटीसाठी पाणी वाचवण्याचे सोपे मिशन सांगा.',
        intentHint: 'water',
      },
      {
        label: 'ओला आणि सुका कचरा वेगळा केला',
        spokenText: 'आज सकाळी मी घरातील ओला आणि सुका कचरा वेगळा केला.',
        intentHint: 'waste',
      },
      {
        label: 'माझा स्कोर आणि रँक',
        spokenText: 'माझा सध्याचा XP स्कोर आणि प्रभाग क्रमांक किती आहे?',
        intentHint: 'status',
      },
    ],
    replyTemplates: {
      wasteMission:
        'छान! "ओला आणि सुका कचरा वर्गीकरण" मिशन पूर्ण करून फोटो अपलोड करा आणि १२० XP मिळवा.',
      waterMission:
        'आजची शिफारस: "सार्वजनिक नळ गळती तपासणी" — गळणारे नळ बंद करून १५० XP मिळवा.',
      publicSpaceMission:
        'सार्वजनिक जागा स्वच्छ ठेवूया: "उद्यान बाक आणि पदपथ स्वच्छता" — १८० XP साठी फोटो पाठवा.',
      energyMission:
        'दिवसा अनावश्यक कॉरिडॉरचे दिवे बंद करून ९० XP मिळवा.',
      statusSummary:
        'तुमचे {xp} XP आणि {streak} दिवसांची स्ट्रीक आहे. तुमचा प्रभाग #{rank} क्रमांकावर आहे.',
      fallback:
        'तुमचा आवाज ऐकला आहे. कचरा, पाणी किंवा सार्वजनिक स्वच्छता मिशन विचारू शकता.',
    },
  },
];

export const INITIAL_MISSIONS: Mission[] = [
  {
    id: 'm-waste-segregation',
    title: 'Wet & Dry Waste Segregation Audit',
    localizedTitle: {
      'hi-IN': 'गीला और सूखा कचरा पृथक्करण',
      'ta-IN': 'மக்கும் மற்றும் மக்காத குப்பை பிரிப்பு',
      'te-IN': 'తడి & పొడి చెత్త వేర్పాటు',
      'kn-IN': 'ಹಸಿ ಮತ್ತು ಒಣ ಕಸ ವಿಂಗಡಣೆ',
      'bn-IN': 'ভেজা ও শুকনো বর্জ্য পৃথকীকরণ',
      'mr-IN': 'ओला आणि सुका कचरा वर्गीकरण',
    },
    category: 'waste',
    difficulty: 'Daily Habit',
    durationMinutes: 10,
    xpReward: 120,
    impactMetric: {
      type: 'waste_kg',
      value: 2.5,
      unitLabel: 'kg diverted from landfill',
    },
    wardTag: 'Indiranagar Ward 14',
    description:
      'Sort organic kitchen compostables into the green bin and clean dry recyclables into the blue bin before morning collection.',
    verificationCriteria: [
      'Two clearly separated household or society waste bins visible',
      'No mixed plastic bags inside the wet organic compost bin',
      'Short voice or text note confirming morning handover',
    ],
    imageKey: 'waste',
    completedCount: 318,
  },
  {
    id: 'm-water-tap-audit',
    title: 'Public Tap & Valve Leak Check',
    localizedTitle: {
      'hi-IN': 'सार्वजनिक नल और लीकेज जांच',
      'ta-IN': 'பொதுக் குழாய் கசிவு சோதனை',
      'te-IN': 'పబ్లిక్ ట్యాప్ లీకేజీ తనిఖీ',
      'kn-IN': 'ಸಾರ್ವಜನಿಕ ನಲ್ಲಿ ಸೋರಿಕೆ ತಪಾಸಣೆ',
      'bn-IN': 'পাবলিক ট্যাপ ও লিকেজ পরীক্ষা',
      'mr-IN': 'सार्वजनिक नळ गळती तपासणी',
    },
    category: 'water',
    difficulty: 'Quick Action',
    durationMinutes: 15,
    xpReward: 150,
    impactMetric: {
      type: 'water_litres',
      value: 65,
      unitLabel: 'litres water saved',
    },
    wardTag: 'Indiranagar Ward 14',
    description:
      'Inspect shared apartment taps, garden hoses, or neighbourhood standposts. Tighten loose valves or log a municipal maintenance alert.',
    verificationCriteria: [
      'Photo of tightened tap, repaired washer, or logged leak point',
      'Location note identifying block, street, or park gate',
    ],
    imageKey: 'water',
    completedCount: 194,
  },
  {
    id: 'm-bench-footpath-care',
    title: 'Neighbourhood Bench & Footpath Clean-Up',
    localizedTitle: {
      'hi-IN': 'पार्क बेंच और फुटपाथ सफाई',
      'ta-IN': 'பூங்கா இருக்கை மற்றும் நடைபாதை தூய்மை',
      'te-IN': 'పార్క్ బెంచ్ & ఫుట్‌పాత్ శుభ్రత',
      'kn-IN': 'ಬಡಾವಣೆ ಬೆಂಚ್ ಮತ್ತು ಪಾದಚಾರಿ ಮಾರ್ಗ ಸ್ವಚ್ಛತೆ',
      'bn-IN': 'পার্ক বেঞ্চ ও ফুটপাত পরিচ্ছন্নতা',
      'mr-IN': 'उद्यान बाक आणि पदपथ स्वच्छता',
    },
    category: 'public_space',
    difficulty: 'Neighbourhood Drive',
    durationMinutes: 25,
    xpReward: 180,
    impactMetric: {
      type: 'public_sqm',
      value: 18,
      unitLabel: 'sq.m public space restored',
    },
    wardTag: '12th Main Park Corridor',
    description:
      'Clear scattered single-use cups and dry wrappers around a community park bench or bus shelter and dispose of them in the nearest public bin.',
    verificationCriteria: [
      'Clear photo of tidy bench, shelter, or pedestrian walkway',
      'Brief note on waste volume collected or bin status',
    ],
    imageKey: 'public_space',
    completedCount: 147,
  },
  {
    id: 'm-rainwater-pit-clear',
    title: 'Stormwater Drain & Recharge Pit Check',
    localizedTitle: {
      'hi-IN': 'वर्षा जल रिचार्ज पिट सफाई',
      'ta-IN': 'மழைநீர் சேகரிப்பு குழி சோதனை',
      'te-IN': 'వర్షపు నీటి రీఛార్జ్ గుంత తనిఖీ',
      'kn-IN': 'ಮಳೆನೀರು ಇಂಗು ಗುಂಡಿ ಪರಿಶೀಲನೆ',
      'bn-IN': 'বৃষ্টির জল রিচার্জ পিট পরীক্ষা',
      'mr-IN': 'पावसाचे पाणी रिचार्ज खड्डा तपासणी',
    },
    category: 'water',
    difficulty: 'Neighbourhood Drive',
    durationMinutes: 20,
    xpReward: 170,
    impactMetric: {
      type: 'water_litres',
      value: 110,
      unitLabel: 'litres groundwater recharged',
    },
    wardTag: 'HAL 2nd Stage Lane',
    description:
      'Remove plastic wrappers and dry leaves blocking your street’s rainwater recharge grate so monsoon runoff enters the aquifer cleanly.',
    verificationCriteria: [
      'Unobstructed drain grate or rainwater recharge cover visible',
      'Collected plastic debris safely bagged for dry waste pickup',
    ],
    imageKey: 'park',
    completedCount: 112,
  },
  {
    id: 'm-ewaste-drop',
    title: 'Apartment E-Waste & Battery Collection',
    localizedTitle: {
      'hi-IN': 'ई-कचरा और बैटरी संग्रह',
      'ta-IN': 'மின்னணு கழிவு மற்றும் பேட்டரி சேகரிப்பு',
      'te-IN': 'ఈ-వేస్ట్ & బ్యాటరీ సేకరణ',
      'kn-IN': 'ಇ-ತ್ಯಾಜ್ಯ ಮತ್ತು ಬ್ಯಾಟರಿ ಸಂಗ್ರಹಣೆ',
      'bn-IN': 'ই-বর্জ্য ও ব্যাটারি সংগ্রহ',
      'mr-IN': 'ई-कचरा आणि बॅटरी संकलन',
    },
    category: 'waste',
    difficulty: 'Daily Habit',
    durationMinutes: 15,
    xpReward: 140,
    impactMetric: {
      type: 'waste_kg',
      value: 1.2,
      unitLabel: 'kg toxic e-waste safely routed',
    },
    wardTag: 'Ward 14 Dry Waste Centre',
    description:
      'Keep dead AA batteries, chargers, and CFL bulbs out of regular bins by depositing them at your ward’s Dry Waste Collection Centre.',
    verificationCriteria: [
      'Photo of e-waste pouch or collection drop box',
      'Note specifying item count or collection centre location',
    ],
    imageKey: 'waste',
    completedCount: 89,
  },
  {
    id: 'm-corridor-energy-check',
    title: 'Daylight Corridor & Streetlamp Check',
    localizedTitle: {
      'hi-IN': 'दिन के समय कॉरिडोर लाइट जांच',
      'ta-IN': 'பகல் நேர மின்சார சேமிப்பு சோதனை',
      'te-IN': 'పగటిపూట కారిడార్ లైట్ తనిఖీ',
      'kn-IN': 'ಹಗಲು ಹೊತ್ತು ಕಾರಿಡಾರ್ ದೀಪ ಪರಿಶೀಲನೆ',
      'bn-IN': 'দিনের আলোয় করিডোর লাইট পরীক্ষা',
      'mr-IN': 'दिवसा कॉरिडॉर दिवे तपासणी',
    },
    category: 'energy',
    difficulty: 'Quick Action',
    durationMinutes: 8,
    xpReward: 90,
    impactMetric: {
      type: 'energy_kwh',
      value: 3.4,
      unitLabel: 'kWh energy conserved',
    },
    wardTag: 'Indiranagar Ward 14',
    description:
      'Switch off shared basement or stairwell lights left running after 7:30 AM and report malfunctioning daytime streetlamps to the ward desk.',
    verificationCriteria: [
      'Photo of switched-off common corridor panel or daylight lamp report',
      'Location note indicating floor or lane number',
    ],
    imageKey: 'public_space',
    completedCount: 165,
  },
];

export const INITIAL_DRIVES: CollaborativeDrive[] = [
  {
    id: 'drive-indiranagar-bins',
    title: '100-Home Zero-Mixed-Waste Week',
    ward: 'Indiranagar Ward 14',
    city: 'Bengaluru',
    category: 'waste',
    summary:
      'Residents across 12th Main and 100ft Road logging consecutive days of 100% segregated wet & dry handover.',
    currentProgress: 384,
    targetGoal: 500,
    unit: 'verified handovers',
    participants: 142,
    deadlineLabel: 'Ends Sunday · 6:00 PM',
    joined: true,
  },
  {
    id: 'drive-tap-rescue',
    title: 'Ward-Wide Leak & Tap Audit',
    ward: 'Indiranagar Ward 14',
    city: 'Bengaluru',
    category: 'water',
    summary:
      'Community sweep of public standposts, school taps, and apartment overhead tank overflows before peak summer.',
    currentProgress: 1860,
    targetGoal: 2500,
    unit: 'litres saved',
    participants: 89,
    deadlineLabel: 'Ends in 5 days',
    joined: false,
  },
  {
    id: 'drive-banyan-walk',
    title: 'Banyan Walk & Bus Shelter Revival',
    ward: '12th Main Park Corridor',
    city: 'Bengaluru',
    category: 'public_space',
    summary:
      'Weekend morning citizen circle clearing litter, repainting faded bench slats, and watering saplings.',
    currentProgress: 640,
    targetGoal: 800,
    unit: 'sq.m restored',
    participants: 64,
    deadlineLabel: 'Saturday · 7:00 AM',
    joined: false,
  },
];

export const INITIAL_WARDS: NeighbourhoodWard[] = [
  {
    id: 'ward-kothrud',
    wardName: 'Kothrud Sector 3',
    city: 'Pune',
    activeCitizens: 198,
    weeklyXp: 18420,
    wasteDivertedKg: 642.5,
    waterSavedLitres: 9240,
    avgStreakDays: 8.4,
  },
  {
    id: 'ward-indiranagar',
    wardName: 'Indiranagar Ward 14',
    city: 'Bengaluru',
    activeCitizens: 142,
    weeklyXp: 16280,
    wasteDivertedKg: 584.0,
    waterSavedLitres: 8110,
    avgStreakDays: 7.9,
    isUserWard: true,
  },
  {
    id: 'ward-adyar',
    wardName: 'Adyar Gandhi Nagar',
    city: 'Chennai',
    activeCitizens: 156,
    weeklyXp: 15890,
    wasteDivertedKg: 518.4,
    waterSavedLitres: 10450,
    avgStreakDays: 7.2,
  },
  {
    id: 'ward-jubilee',
    wardName: 'Jubilee Hills Road 36',
    city: 'Hyderabad',
    activeCitizens: 121,
    weeklyXp: 13440,
    wasteDivertedKg: 429.0,
    waterSavedLitres: 7320,
    avgStreakDays: 6.5,
  },
  {
    id: 'ward-bandra',
    wardName: 'Bandra West Pali Hill',
    city: 'Mumbai',
    activeCitizens: 134,
    weeklyXp: 12910,
    wasteDivertedKg: 465.2,
    waterSavedLitres: 6180,
    avgStreakDays: 6.1,
  },
  {
    id: 'ward-saltlake',
    wardName: 'Salt Lake Sector II',
    city: 'Kolkata',
    activeCitizens: 109,
    weeklyXp: 11350,
    wasteDivertedKg: 392.8,
    waterSavedLitres: 6890,
    avgStreakDays: 5.8,
  },
];

export const BADGE_CATALOG: BadgeItem[] = [
  {
    id: 'b-segregation-pro',
    name: 'Zero-Mix Steward',
    criteria: 'Divert at least 10 kg of segregated household waste',
    category: 'waste',
    targetValue: 10,
    metricKey: 'wasteKg',
    emblemType: 'segregation',
  },
  {
    id: 'b-water-guardian',
    name: 'Jal Rakshak',
    criteria: 'Conserve 200 litres through leak checks and drain clearing',
    category: 'water',
    targetValue: 200,
    metricKey: 'waterLitres',
    emblemType: 'water',
  },
  {
    id: 'b-streak-7',
    name: 'Seven-Day Habit',
    criteria: 'Maintain a 7-day unbroken daily civic action streak',
    category: 'streak',
    targetValue: 7,
    metricKey: 'streakDays',
    emblemType: 'streak',
  },
  {
    id: 'b-park-custodian',
    name: 'Public Space Custodian',
    criteria: 'Restore 30 sq.m of shared footpaths, benches, or parks',
    category: 'public_space',
    targetValue: 30,
    metricKey: 'publicSqm',
    emblemType: 'park',
  },
  {
    id: 'b-community-ally',
    name: 'Neighbourhood Ally',
    criteria: 'Join 2 collaborative ward drives with neighbours',
    category: 'community',
    targetValue: 2,
    metricKey: 'drivesJoined',
    emblemType: 'warden',
  },
  {
    id: 'b-civic-champion',
    name: 'Ward Champion',
    criteria: 'Complete 6 verified real-world civic missions',
    category: 'community',
    targetValue: 6,
    metricKey: 'missionsCompleted',
    emblemType: 'voice',
  },
];

export const INITIAL_CITIZEN: CitizenProfile = {
  name: 'Ananya Sharma',
  wardId: 'ward-indiranagar',
  wardLabel: 'Indiranagar Ward 14',
  city: 'Bengaluru',
  preferredLanguage: 'en-IN',
  xp: 840,
  streakDays: 6,
  missionsCompleted: 4,
  wasteKg: 8.5,
  waterLitres: 145,
  publicSqm: 18,
  energyKwh: 6.8,
  voiceQueriesCount: 3,
  drivesJoined: ['drive-indiranagar-bins'],
  completedMissionIds: ['m-waste-segregation', 'm-water-tap-audit'],
  submissions: [
    {
      id: 'sub-seed-1',
      missionId: 'm-waste-segregation',
      missionTitle: 'Wet & Dry Waste Segregation Audit',
      category: 'waste',
      note: 'Segregated kitchen compostables and rinsed milk cartons ahead of 8 AM Pourakarmika collection.',
      wardName: 'Indiranagar Ward 14',
      photoDataUrl: '',
      photoFileName: 'morning_segregation_bin.jpg',
      timestamp: 'Yesterday, 07:52 AM',
      xpAwarded: 120,
      impactDelta: 2.5,
      impactUnit: 'kg diverted',
      verificationSteps: [
        'Dual-bin separation confirmed',
        'Location matched to Indiranagar Ward 14',
        'Habit streak extended to Day 6',
      ],
    },
    {
      id: 'sub-seed-2',
      missionId: 'm-water-tap-audit',
      missionTitle: 'Public Tap & Valve Leak Check',
      category: 'water',
      note: 'Replaced worn rubber washer on the ground-floor courtyard tap beside Block B.',
      wardName: 'Indiranagar Ward 14',
      photoDataUrl: '',
      photoFileName: 'courtyard_tap_fixed.jpg',
      timestamp: '2 days ago, 05:18 PM',
      xpAwarded: 150,
      impactDelta: 65,
      impactUnit: 'L conserved',
      verificationSteps: [
        'Tap fixture check verified',
        'Leak stoppage note matched criteria',
        'Ward water ledger updated',
      ],
    },
  ],
  dailyHistory: [
    { dayLabel: 'Mon', actionsCount: 1, xpEarned: 120 },
    { dayLabel: 'Tue', actionsCount: 1, xpEarned: 150 },
    { dayLabel: 'Wed', actionsCount: 2, xpEarned: 210 },
    { dayLabel: 'Thu', actionsCount: 1, xpEarned: 90 },
    { dayLabel: 'Fri', actionsCount: 1, xpEarned: 120 },
    { dayLabel: 'Sat', actionsCount: 1, xpEarned: 150 },
    { dayLabel: 'Today', actionsCount: 0, xpEarned: 0 },
  ],
};

export function getCitizenLevel(xp: number): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  const tiers = [
    { min: 0, title: 'Civic Starter' },
    { min: 300, title: 'Lane Steward' },
    { min: 700, title: 'Ward Guardian' },
    { min: 1200, title: 'Neighbourhood Catalyst' },
    { min: 1900, title: 'Civic Architect' },
  ];

  let idx = 0;
  for (let i = 0; i < tiers.length; i++) {
    if (xp >= tiers[i].min) {
      idx = i;
    }
  }

  const currentFloor = tiers[idx].min;
  const nextCeil = idx < tiers.length - 1 ? tiers[idx + 1].min : currentFloor + 800;
  const progressPercent = Math.min(
    100,
    Math.round(((xp - currentFloor) / (nextCeil - currentFloor)) * 100)
  );

  return {
    level: idx + 1,
    title: tiers[idx].title,
    currentLevelXp: currentFloor,
    nextLevelXp: nextCeil,
    progressPercent,
  };
}
