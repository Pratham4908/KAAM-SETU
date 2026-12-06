import type { AppLocale } from '../types'

export interface UiTranslations {
  nav: {
    categories: string
    howItWorks: string
    featuredWorkers: string
    findWorkers: string
    jobs: string
    login: string
    getStarted: string
    logout: string
    dashboard: string
    languageLabel: string
  }
  hero: {
    badge: string
    titleLead: string
    titleHighlight: string
    subtitle: string
    primaryCta: string
    secondaryCta: string
    pillar1: string
    pillar2: string
    pillar3: string
  }
  categories: {
    eyebrow: string
    title: string
    highlight: string
    description: string
  }
  howItWorks: {
    eyebrow: string
    title: string
    highlight: string
    description: string
    workerTab: string
    customerTab: string
    workerCta: string
    customerCta: string
  }
  register: {
    eyebrow: string
    titleLead: string
    titleHighlight: string
    subtitle: string
    workerTab: string
    customerTab: string
    submitWorker: string
    submitCustomer: string
  }
  directory: {
    badge: string
    titleLead: string
    titleHighlight: string
    subtitle: string
    compareAction: string
  }
  jobs: {
    badge: string
    titleLead: string
    titleHighlight: string
    subtitle: string
  }
}

export const UI_TRANSLATIONS: Record<AppLocale, UiTranslations> = {
  en: {
    nav: {
      categories: 'Categories',
      howItWorks: 'How It Works',
      featuredWorkers: 'Featured Workers',
      findWorkers: 'Find Workers',
      jobs: 'Jobs',
      login: 'Login',
      getStarted: 'Get Started',
      logout: 'Logout',
      dashboard: 'Dashboard',
      languageLabel: 'Language',
    },
    hero: {
      badge: "Bharat's Digital Workforce Ecosystem",
      titleLead: 'Har Hunar Ki Pehchaan.',
      titleHighlight: 'Har Worker Ko Kaam.',
      subtitle:
        "India's informal workforce builds our homes, factories, and cities—yet often lacks a trusted digital identity or portfolio. KAAM-SETU bridges skilled workers with homeowners, contractors, and businesses through verifiable QR KAAM-IDs, work portfolios, and AI-powered discovery.",
      primaryCta: 'Create Worker Identity',
      secondaryCta: 'Explore Skilled Workers',
      pillar1: 'Portable Skill Identity',
      pillar2: 'Scannable QR KAAM-ID',
      pillar3: 'Gemini AI Skill Matching',
    },
    categories: {
      eyebrow: 'Worker Categories',
      title: 'Skilled Trades Across',
      highlight: 'Every Indian City',
      description:
        'From bijli mistris and rajmistris to solar rooftop specialists—select any trade below to filter skilled profiles.',
    },
    howItWorks: {
      eyebrow: 'Two-Sided Ecosystem',
      title: 'Built for Both',
      highlight: 'Karigars & Customers',
      description:
        'Whether you are a skilled worker building your professional identity or a homeowner hiring for a project, every step is designed for clarity and trust.',
      workerTab: 'For Skilled Workers',
      customerTab: 'For Customers & Contractors',
      workerCta: 'Register as a Skilled Worker',
      customerCta: 'Register as a Customer',
    },
    register: {
      eyebrow: 'KAAM-SETU Multilingual Onboarding',
      titleLead: 'Create Your',
      titleHighlight: 'KAAM-SETU Account',
      subtitle:
        'Register using text or voice AI onboarding to generate your digital KAAM-ID, or join as a customer to post jobs and hire trusted talent.',
      workerTab: 'Skilled Worker',
      customerTab: 'Customer / Client',
      submitWorker: 'Register & Generate KAAM-ID',
      submitCustomer: 'Create Customer Account',
    },
    directory: {
      badge: 'Live Worker Directory',
      titleLead: 'Find Verified',
      titleHighlight: 'Skilled Workers',
      subtitle:
        'Browse registered karigars and technicians by trade, experience, city, rate, comparison matrix, and Gemini AI skill recommendations.',
      compareAction: 'Compare Workers',
    },
    jobs: {
      badge: 'Live Job Marketplace',
      titleLead: 'Discover Open',
      titleHighlight: 'Work Opportunities',
      subtitle:
        'Verified households and contractors post requirements directly. Workers inspect AI skill match insights, apply with transparent rates, and track responses.',
    },
  },
  hi: {
    nav: {
      categories: 'श्रेणियाँ (Trades)',
      howItWorks: 'कैसे काम करता है',
      featuredWorkers: 'प्रमुख कारीगर',
      findWorkers: 'कारीगर खोजें',
      jobs: 'काम / नौकरियाँ',
      login: 'लॉगिन',
      getStarted: 'शुरू करें',
      logout: 'लॉगआउट',
      dashboard: 'डैशबोर्ड',
      languageLabel: 'भाषा',
    },
    hero: {
      badge: 'भारत का डिजिटल कार्यबल इकोसिस्टम',
      titleLead: 'हर हुनर की पहचान.',
      titleHighlight: 'हर वर्कर को काम.',
      subtitle:
        'भारत के कुशल कारीगर हमारे घर और शहर बनाते हैं। KAAM-SETU बिजली मिस्त्री, राजमिस्त्री, प्लंबर और तकनीशियनों को QR KAAM-ID, कार्य पोर्टफोलियो और Gemini AI के ज़रिए सीधे ग्राहकों और ठेकेदारों से जोड़ता है।',
      primaryCta: 'वर्कर पहचान (KAAM-ID) बनाएं',
      secondaryCta: 'कुशल कारीगर देखें',
      pillar1: 'डिजिटल स्किल पहचान',
      pillar2: 'स्कैन करने योग्य QR KAAM-ID',
      pillar3: 'Gemini AI स्किल मैचिंग',
    },
    categories: {
      eyebrow: 'कारीगर श्रेणियाँ',
      title: 'हर भारतीय शहर में',
      highlight: 'कुशल कारीगर उपलब्ध',
      description:
        'बिजली मिस्त्री, राजमिस्त्री, प्लंबर से लेकर सोलर तकनीशियन तक—किसी भी काम की श्रेणी चुनें।',
    },
    howItWorks: {
      eyebrow: 'दो-तरफा डिजिटल मंच',
      title: 'कारीगरों और ग्राहकों',
      highlight: 'दोनों के लिए निर्मित',
      description:
        'चाहे आप अपनी डिजिटल पहचान बनाने वाले कारीगर हों या विश्वसनीय कामगार खोजने वाले ग्राहक, हर कदम सरल और सुरक्षित है।',
      workerTab: 'कुशल कारीगरों के लिए',
      customerTab: 'ग्राहकों और ठेकेदारों के लिए',
      workerCta: 'कारीगर के रूप में पंजीकरण करें',
      customerCta: 'ग्राहक के रूप में पंजीकरण करें',
    },
    register: {
      eyebrow: 'KAAM-SETU बहुभाषी पंजीकरण',
      titleLead: 'अपना बनाएं',
      titleHighlight: 'KAAM-SETU खाता',
      subtitle:
        'आवाज़ (Voice) या AI सहायता से आसानी से प्रोफ़ाइल भरें और अपना डिजिटल KAAM-ID प्राप्त करें।',
      workerTab: 'कुशल कारीगर (Worker)',
      customerTab: 'ग्राहक / ठेकेदार (Customer)',
      submitWorker: 'रजिस्टर करें और KAAM-ID पाएं',
      submitCustomer: 'ग्राहक खाता बनाएं',
    },
    directory: {
      badge: 'लाइव वर्कर डायरेक्टरी',
      titleLead: 'सत्यापित',
      titleHighlight: 'कुशल कारीगर खोजें',
      subtitle:
        'शहर, अनुभव, दैनिक दर, पोर्टफोलियो तुलना और Gemini AI सुझावों के साथ सही कारीगर चुनें।',
      compareAction: 'तुलना करें',
    },
    jobs: {
      badge: 'लाइव जॉब मार्केटप्लेस',
      titleLead: 'नए काम के',
      titleHighlight: 'अवसर खोजें',
      subtitle:
        'ग्राहकों और ठेकेदारों द्वारा डाले गए सीधे काम देखें, AI मैच स्कोर जांचें और पारदर्शी दर पर आवेदन करें।',
    },
  },
  mr: {
    nav: {
      categories: 'कामाचे प्रकार',
      howItWorks: 'कसे कार्य करते',
      featuredWorkers: 'प्रमुख कारागीर',
      findWorkers: 'कारागीर शोधा',
      jobs: 'कामाच्या संधी',
      login: 'लॉगिन',
      getStarted: 'सुरू करा',
      logout: 'लॉगआउट',
      dashboard: 'डॅशबोर्ड',
      languageLabel: 'भाषा',
    },
    hero: {
      badge: 'भारताचे डिजिटल कौशल्य व्यासपीठ',
      titleLead: 'हर हुनर की पहचान.',
      titleHighlight: 'हर वर्कर को काम.',
      subtitle:
        'भारतातील कुशल कामगार आपली घरे आणि शहरे घडवतात. KAAM-SETU इलेक्ट्रिशियन, गवंडी, प्लंबर आणि तंत्रज्ञांना QR KAAM-ID, कामाचा पोर्टफोलिओ आणि Gemini AI द्वारे थेट ग्राहकांशी जोडते.',
      primaryCta: 'कामगार ओळख (KAAM-ID) बनवा',
      secondaryCta: 'कुशल कारागीर पहा',
      pillar1: 'डिजिटल कौशल्य ओळख',
      pillar2: 'स्कॅन करता येणारे QR KAAM-ID',
      pillar3: 'Gemini AI जुळवून देणारे तंत्रज्ञान',
    },
    categories: {
      eyebrow: 'कामाच्या श्रेणी',
      title: 'प्रत्येक भारतीय शहरात',
      highlight: 'कुशल कारागीर',
      description:
        'इलेक्ट्रिशियन, गवंडी, प्लंबर ते सोलर तंत्रज्ञ—कोणत्याही कामाची श्रेणी निवडून प्रोफाइल्स पहा.',
    },
    howItWorks: {
      eyebrow: 'दोन-बाजूंचे व्यासपीठ',
      title: 'कारागीर आणि ग्राहक',
      highlight: 'दोघांसाठी उपयुक्त',
      description:
        'तुम्ही स्वतःची डिजिटल ओळख निर्माण करणारे कारागीर असाल किंवा विश्वासार्ह कामगार शोधणारे ग्राहक, प्रत्येक टप्पा सोपा आणि सुरक्षित आहे.',
      workerTab: 'कुशल कारागिरांसाठी',
      customerTab: 'ग्राहक आणि कंत्राटदारांसाठी',
      workerCta: 'कामगार म्हणून नोंदणी करा',
      customerCta: 'ग्राहक म्हणून नोंदणी करा',
    },
    register: {
      eyebrow: 'KAAM-SETU बहुभाषिक नोंदणी',
      titleLead: 'तुमचे तयार करा',
      titleHighlight: 'KAAM-SETU खाते',
      subtitle:
        'व्हॉइस किंवा AI मदतीने मराठी, हिंदी किंवा इंग्रजीतून माहिती भरा आणि डिजिटल KAAM-ID मिळवा.',
      workerTab: 'कुशल कारागीर (Worker)',
      customerTab: 'ग्राहक / कंत्राटदार',
      submitWorker: 'नोंदणी करा आणि KAAM-ID मिळवा',
      submitCustomer: 'ग्राहक खाते तयार करा',
    },
    directory: {
      badge: 'लाइव्ह कामगार निर्देशिका',
      titleLead: 'पडताळलेले',
      titleHighlight: 'कुशल कारागीर शोधा',
      subtitle:
        'शहर, अनुभव, दैनिक दर, तुलना तक्ता आणि Gemini AI शिफारसीनुसार योग्य कामगार निवडा.',
      compareAction: 'तुलना करा',
    },
    jobs: {
      badge: 'लाइव्ह काम मार्केटप्लेस',
      titleLead: 'नवीन कामाच्या',
      titleHighlight: 'संधी पहा',
      subtitle:
        'ग्राहकांनी टाकलेली कामे पहा, AI जुळणारे गुण तपासा आणि योग्य दरासह अर्ज करा.',
    },
  },
}

export const LOCALE_OPTIONS: Array<{ code: AppLocale; label: string; nativeLabel: string }> = [
  { code: 'en', label: 'English', nativeLabel: 'EN' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिंदी' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी' },
]
