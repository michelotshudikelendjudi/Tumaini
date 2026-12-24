import type {AppLanguage, ServiceId} from '../types/tumaini';

export interface LanguageOption {
  code: AppLanguage;
  label: string;
  shortLabel: string;
  roleLabel: string;
  speechLocale: string;
}

export const DRC_LANGUAGES: LanguageOption[] = [
  {
    code: 'fr',
    label: 'Français',
    shortLabel: 'FR',
    roleLabel: 'Officielle',
    speechLocale: 'fr-CD',
  },
  {
    code: 'ln',
    label: 'Lingala',
    shortLabel: 'LN',
    roleLabel: 'Nationale',
    speechLocale: 'ln-CD',
  },
  {
    code: 'sw',
    label: 'Swahili',
    shortLabel: 'SW',
    roleLabel: 'Nationale',
    speechLocale: 'sw-CD',
  },
  {
    code: 'lua',
    label: 'Tshiluba',
    shortLabel: 'LUA',
    roleLabel: 'Nationale',
    speechLocale: 'fr-CD',
  },
  {
    code: 'kg',
    label: 'Kikongo',
    shortLabel: 'KG',
    roleLabel: 'Nationale',
    speechLocale: 'fr-CD',
  },
];

export interface UiStrings {
  greeting: string;
  homeSubtitle: string;
  searchPlaceholder: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCta: string;
  servicesHeading: string;
  seeAll: string;
  seeMore: string;
  verifiedNearby: string;
  bookBtn: string;
  profileBtn: string;
  allProvincesLabel: string;
  navHome: string;
  navSearch: string;
  navRequests: string;
  navProfile: string;
  voiceTitle: string;
  voiceSubtitle: string;
  voiceTapToSpeak: string;
  voiceListening: string;
  voiceAnalyzing: string;
  voiceUnderstood: string;
  voiceFindBtn: string;
  voiceTypeBtn: string;
  voiceExamplesTitle: string;
  voiceTip: string;
  paymentTitle: string;
  escrowTitle: string;
  escrowDesc: string;
  doneTitle: string;
  doneSubtitle: string;
  confirmReleaseBtn: string;
  reportIssueBtn: string;
  verifiedBanner: string;
  services: Record<ServiceId, string>;
}

export const TRANSLATIONS: Record<AppLanguage, UiStrings> = {
  fr: {
    greeting: 'Bonjour',
    homeSubtitle: 'Que cherchez-vous aujourd’hui ?',
    searchPlaceholder: 'Rechercher plomberie, électricité...',
    heroTitle: 'Un fundi de confiance près de chez vous',
    heroSubtitle: 'Dans les 26 provinces de la RDC',
    heroCta: 'Voir à proximité',
    servicesHeading: 'Nos services',
    seeAll: 'Tout voir',
    seeMore: 'Voir plus',
    verifiedNearby: 'Fundis vérifiés près de vous',
    bookBtn: 'Réserver',
    profileBtn: 'Profil',
    allProvincesLabel: 'Toutes les provinces',
    navHome: 'Accueil',
    navSearch: 'Recherche',
    navRequests: 'Demandes',
    navProfile: 'Profil',
    voiceTitle: 'Recherche vocale',
    voiceSubtitle: 'Parlez dans votre langue, on trouve pour vous',
    voiceTapToSpeak: 'Touchez le micro pour parler',
    voiceListening: 'Écoute en cours...',
    voiceAnalyzing: 'Analyse de votre demande...',
    voiceUnderstood: 'Compris :',
    voiceFindBtn: 'Trouver des fundis près de moi',
    voiceTypeBtn: 'Ou taper ma demande',
    voiceExamplesTitle: 'Exemples à essayer :',
    voiceTip: 'Parlez en français, lingala, swahili, tshiluba ou kikongo.',
    paymentTitle: 'Paiement sécurisé',
    escrowTitle: 'Votre argent est bloqué en sécurité',
    escrowDesc: 'Il ne sera libéré qu’après la fin du travail. Vous payez seulement quand vous êtes satisfait.',
    doneTitle: 'Travail terminé !',
    doneSubtitle: 'Vérifiez la photo et libérez le paiement.',
    confirmReleaseBtn: 'Confirmer et libérer le paiement',
    reportIssueBtn: 'Signaler un problème',
    verifiedBanner: 'Tous les fundis sont vérifiés (ID + photo + avis des voisins)',
    services: {
      electricite: 'Électricité',
      plomberie: 'Plomberie',
      maconnerie: 'Maçonnerie',
      peinture: 'Peinture',
      menage: 'Ménage',
      jardinage: 'Jardinage',
      menuiserie: 'Menuiserie',
      autres: 'Autres',
    },
  },
  ln: {
    greeting: 'Mbote',
    homeSubtitle: 'Ozali koluka nini lelo ?',
    searchPlaceholder: 'Luka mayi, courant, masini...',
    heroTitle: 'Mosali ya bondimi penepene na yo',
    heroSubtitle: 'Na bituka nyonso 26 ya RDC',
    heroCta: 'Tala penepene',
    servicesHeading: 'Misala na biso',
    seeAll: 'Tala nyonso',
    seeMore: 'Tala mosusu',
    verifiedNearby: 'Basali ya bondimi penepene',
    bookBtn: 'Senga',
    profileBtn: 'Profil',
    allProvincesLabel: 'Bituka nyonso',
    navHome: 'Ndako',
    navSearch: 'Boluki',
    navRequests: 'Masengi',
    navProfile: 'Profil',
    voiceTitle: 'Boluki na mongongo',
    voiceSubtitle: 'Loba na lokota na yo, tokoluka mpo na yo',
    voiceTapToSpeak: 'Finá micro mpo na koloba',
    voiceListening: 'Tozali koyoka...',
    voiceAnalyzing: 'Tozali kokanisa...',
    voiceUnderstood: 'Tokangi :',
    voiceFindBtn: 'Zwa basali penepene na ngai',
    voiceTypeBtn: 'To koma lisengi na ngai',
    voiceExamplesTitle: 'Bandakisa ya komeka :',
    voiceTip: 'Loba na français, lingala, swahili, tshiluba to kikongo.',
    paymentTitle: 'Kofuta na bokengi',
    escrowTitle: 'Mbongo na yo ekangami na bokengi',
    escrowDesc: 'Ekosolwa kaka soki mosala esili. Okofuta kaka soki osepeli.',
    doneTitle: 'Mosala esili !',
    doneSubtitle: 'Tala foto mpe pesa mbongo.',
    confirmReleaseBtn: 'Ndima mpe futa mbongo',
    reportIssueBtn: 'Yebisa mokakatano',
    verifiedBanner: 'Basali nyonso batali bango (ID + foto + baninga)',
    services: {
      electricite: 'Kura',
      plomberie: 'Mayi',
      maconnerie: 'Kotongama',
      peinture: 'Langi',
      menage: 'Bopeto',
      jardinage: 'Elanga',
      menuiserie: 'Mabaya',
      autres: 'Mosusu',
    },
  },
  sw: {
    greeting: 'Jambo',
    homeSubtitle: 'Unatafuta nini leo ?',
    searchPlaceholder: 'Tafuta umeme, maji, ujenzi...',
    heroTitle: 'Fundi wa uaminifu karibu nawe',
    heroSubtitle: 'Katika mikoa yote 26 ya DRC',
    heroCta: 'Ona walio karibu',
    servicesHeading: 'Huduma zetu',
    seeAll: 'Ona zote',
    seeMore: 'Ona zaidi',
    verifiedNearby: 'Mafundi waliothibitishwa karibu',
    bookBtn: 'Agiza',
    profileBtn: 'Wasifu',
    allProvincesLabel: 'Mikoa yote',
    navHome: 'Nyumbani',
    navSearch: 'Tafuta',
    navRequests: 'Maombi',
    navProfile: 'Wasifu',
    voiceTitle: 'Tafuta kwa sauti',
    voiceSubtitle: 'Zungumza kwa lugha yako, tunakutafutia',
    voiceTapToSpeak: 'Gusa maikrofoni uzungumze',
    voiceListening: 'Tunasikiliza...',
    voiceAnalyzing: 'Tunachambua ombi lako...',
    voiceUnderstood: 'Tumeelewa :',
    voiceFindBtn: 'Pata mafundi karibu nami',
    voiceTypeBtn: 'Au andika ombi langu',
    voiceExamplesTitle: 'Mifano ya kujaribu :',
    voiceTip: 'Zungumza kifaransa, lingala, swahili, tshiluba au kikongo.',
    paymentTitle: 'Malipo salama',
    escrowTitle: 'Pesa zako zimehifadhiwa salama',
    escrowDesc: 'Zitalipwa tu kazi ikimalizika. Unalipa tu ukiridhika.',
    doneTitle: 'Kazi imekamilika !',
    doneSubtitle: 'Kagua picha na achilia malipo.',
    confirmReleaseBtn: 'Thibitisha na ulipe',
    reportIssueBtn: 'Ripoti tatizo',
    verifiedBanner: 'Mafundi wote wamethibitishwa (Kitambulisho + picha + majirani)',
    services: {
      electricite: 'Umeme',
      plomberie: 'Maji',
      maconnerie: 'Ujenzi',
      peinture: 'Rangi',
      menage: 'Usafi',
      jardinage: 'Bustani',
      menuiserie: 'Useremala',
      autres: 'Zingine',
    },
  },
  lua: {
    greeting: 'Moyo',
    homeSubtitle: 'Udi ukeba tshinyi lelu ?',
    searchPlaceholder: 'Keba mayi, mudimu wa nshinga...',
    heroTitle: 'Muenji wa mudimu muimpe pabuipi nebe',
    heroSubtitle: 'Mu provinse yonso 26 ya RDC',
    heroCta: 'Mona ba pabuipi',
    servicesHeading: 'Midimu yetu',
    seeAll: 'Mona yonso',
    seeMore: 'Mona mikuabu',
    verifiedNearby: 'Benji ba mudimu ba lulamatu',
    bookBtn: 'Lomba',
    profileBtn: 'Profil',
    allProvincesLabel: 'Provinse yonso',
    navHome: 'Kumbelu',
    navSearch: 'Dikeba',
    navRequests: 'Malomba',
    navProfile: 'Profil',
    voiceTitle: 'Dikeba ne diyi',
    voiceSubtitle: 'Akula mu muakulu webe, tukukebela',
    voiceTapToSpeak: 'Lenga micro bua kuakula',
    voiceListening: 'Tudi tuteleja...',
    voiceAnalyzing: 'Tudi tutangila...',
    voiceUnderstood: 'Tumvui :',
    voiceFindBtn: 'Peta benji ba mudimu pabuipi',
    voiceTypeBtn: 'Pesha bua kufunda',
    voiceExamplesTitle: 'Bilejilu bia kuteta :',
    voiceTip: 'Akula mu français, lingala, swahili, tshiluba anyi kikongo.',
    paymentTitle: 'Difuta dimpe',
    escrowTitle: 'Makuta ebe adi malama bimpe',
    escrowDesc: 'Nebafute anu mudimu mujike. Udi ufuta anu paudi usanka.',
    doneTitle: 'Mudimu mujike !',
    doneSubtitle: 'Tangila foto ne futa makuta.',
    confirmReleaseBtn: 'Itaba ne futa makuta',
    reportIssueBtn: 'Londa bualu bubi',
    verifiedBanner: 'Benji ba mudimu bonso badi balongolola (ID + foto + bena mutumba)',
    services: {
      electricite: 'Nshinga',
      plomberie: 'Mayi',
      maconnerie: 'Dibaka',
      peinture: 'Langi',
      menage: 'Bupolopolo',
      jardinage: 'Budimi',
      menuiserie: 'Mabaya',
      autres: 'Mikuabu',
    },
  },
  kg: {
    greeting: 'Mbote',
    homeSubtitle: 'Nki nge ke sosa bubu yai ?',
    searchPlaceholder: 'Sosa masa, kura, kisalu...',
    heroTitle: 'Musadi ya mbote penepene na nge',
    heroSubtitle: 'Na bizunga yonso 26 ya RDC',
    heroCta: 'Tala penepene',
    servicesHeading: 'Bisalu na beto',
    seeAll: 'Tala yonso',
    seeMore: 'Tala yankaka',
    verifiedNearby: 'Basadi ya mbote penepene',
    bookBtn: 'Bomba',
    profileBtn: 'Profil',
    allProvincesLabel: 'Bizunga yonso',
    navHome: 'Nzo',
    navSearch: 'Kusosa',
    navRequests: 'Bandombulu',
    navProfile: 'Profil',
    voiceTitle: 'Kusosa na ndinga',
    voiceSubtitle: 'Tuba na ndinga na nge, beto ke sosa',
    voiceTapToSpeak: 'Simba micro sambu na kutuba',
    voiceListening: 'Beto ke wa...',
    voiceAnalyzing: 'Beto ke tala...',
    voiceUnderstood: 'Beto me wa :',
    voiceFindBtn: 'Zwa basadi penepene na mono',
    voiceTypeBtn: 'To sonika ndombulu na mono',
    voiceExamplesTitle: 'Bambandu ya kutala :',
    voiceTip: 'Tuba na français, lingala, swahili, tshiluba to kikongo.',
    paymentTitle: 'Kufuta ya mbote',
    escrowTitle: 'Mbongo na nge kele na lutaninu',
    escrowDesc: 'Yo ta futama kaka kana kisalu me mana. Nge ke futa kaka kana nge me sepela.',
    doneTitle: 'Kisalu me mana !',
    doneSubtitle: 'Tala foto mpe pesa mbongo.',
    confirmReleaseBtn: 'Ndima mpe futa mbongo',
    reportIssueBtn: 'Zabisa mpasi',
    verifiedBanner: 'Basadi yonso me zabanaka (ID + foto + bamfinangani)',
    services: {
      electricite: 'Kura',
      plomberie: 'Masa',
      maconnerie: 'Kutunga',
      peinture: 'Langi',
      menage: 'Bunkele',
      jardinage: 'Kilanga',
      menuiserie: 'Mabaya',
      autres: 'Yankaka',
    },
  },
};

export const VOICE_EXAMPLES_MULTILANG: Array<{
  text: string;
  lang: AppLanguage;
  serviceLabel: string;
}> = [
  {
    text: 'Un électricien à Gombe, Kinshasa',
    lang: 'fr',
    serviceLabel: 'Français',
  },
  {
    text: 'Nazali koluka fundi ya mayi na Limete',
    lang: 'ln',
    serviceLabel: 'Lingala',
  },
  {
    text: 'Fundi wa umeme Kenya Lubumbashi',
    lang: 'sw',
    serviceLabel: 'Swahili',
  },
  {
    text: 'Muenji wa mayi mu Mbuji-Mayi',
    lang: 'lua',
    serviceLabel: 'Tshiluba',
  },
  {
    text: 'Musadi ya kura na Matadi Kongo-Central',
    lang: 'kg',
    serviceLabel: 'Kikongo',
  },
];

export function t(lang: AppLanguage): UiStrings {
  return TRANSLATIONS[lang] ?? TRANSLATIONS.fr;
}
