export type AppLanguage = 'fr' | 'ln' | 'sw' | 'lua' | 'kg';

export type ServiceId =
  | 'electricite'
  | 'plomberie'
  | 'maconnerie'
  | 'peinture'
  | 'menage'
  | 'jardinage'
  | 'menuiserie'
  | 'autres';

export type Province =
  | 'Kinshasa'
  | 'Haut-Katanga'
  | 'Kongo-Central'
  | 'Nord-Kivu'
  | 'Sud-Kivu'
  | 'Kasaï-Oriental'
  | 'Kasaï-Central'
  | 'Kasaï'
  | 'Tshopo'
  | 'Lualaba'
  | 'Équateur'
  | 'Ituri'
  | 'Maniema'
  | 'Tanganyika'
  | 'Haut-Lomami'
  | 'Lomami'
  | 'Sankuru'
  | 'Kwilu'
  | 'Kwango'
  | 'Mai-Ndombe'
  | 'Mongala'
  | 'Nord-Ubangi'
  | 'Sud-Ubangi'
  | 'Tshuapa'
  | 'Bas-Uele'
  | 'Haut-Uele';

export type Quartier = string;

export type ScreenId =
  | 'home'
  | 'voice'
  | 'list'
  | 'profile'
  | 'payment'
  | 'completion'
  | 'requests'
  | 'account';

export type PaymentProvider =
  | 'mpesa'
  | 'airtel'
  | 'orange'
  | 'afrimoney'
  | 'illicocash';

export type BookingStatus =
  | 'bloque'
  | 'termine_a_valider'
  | 'libere'
  | 'litige'
  | 'rembourse';

export interface ServiceItem {
  id: ServiceId;
  label: string;
  shortLabel: string;
  swahiliHint: string;
  bgTint: string;
  iconColor: string;
  defaultPrice: number;
  sampleTask: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  quartier: string;
  province?: Province;
  rating: number;
  comment: string;
  dateLabel: string;
  verifiedNeighbor: boolean;
}

export interface WorkGalleryItem {
  id: string;
  title: string;
  quartier: string;
  image?: string;
  colorTint: string;
  dateLabel: string;
}

export interface ServicePackage {
  id: string;
  title: string;
  priceFc: number;
  duration: string;
}

export interface Fundi {
  id: string;
  name: string;
  specialty: string;
  serviceId: ServiceId;
  secondaryServices?: ServiceId[];
  province: Province;
  city: string;
  quartier: string;
  distanceKm: number;
  rating: number;
  reviewCount: number;
  jobsCompleted: number;
  yearsExp: number;
  availability: 'now' | '30min';
  availabilityLabel: string;
  startingPriceFc: number;
  phone: string;
  whatsapp?: string;
  publicEmail?: string;
  allowPublicContact?: boolean;
  isCloudProfile?: boolean;
  photo?: string;
  coverPhoto?: string;
  avatarBg: string;
  initials: string;
  bio: string;
  verifiedId: boolean;
  verifiedPolice: boolean;
  zones: string[];
  mapPos: {x: number; y: number};
  packages: ServicePackage[];
  reviews: ReviewItem[];
  works: WorkGalleryItem[];
}

export interface Booking {
  id: string;
  fundiId: string;
  taskTitle: string;
  province?: Province;
  quartier: string;
  amountFc: number;
  provider: PaymentProvider;
  phone: string;
  status: BookingStatus;
  createdAt: string;
  completedPhoto?: string;
  completedCaption: string;
  rating?: number;
  reviewComment?: string;
  issueReason?: string;
  issueNote?: string;
  clientRefundAgreed?: boolean;
  fundiRefundAgreed?: boolean;
  fundiProofNote?: string;
  platformFeeFc?: number;
  refundAmountFc?: number;
  receiptRef: string;
}

export interface ParsedVoiceResult {
  serviceId: ServiceId;
  serviceLabel: string;
  province: Province | null;
  quartier: string | null;
  urgency: string;
  summary: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'fundi';
  text: string;
  time: string;
}

export interface UserProfile {
  firstName: string;
  fullName: string;
  phone: string;
  province: Province;
  quartier: string;
  city: string;
  language: AppLanguage;
}
