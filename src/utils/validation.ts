import type {
  AppLanguage,
  Booking,
  BookingStatus,
  ChatMessage,
  PaymentProvider,
  Province,
  ReviewItem,
  UserProfile,
} from '../types/tumaini';
import {DEFAULT_USER_PROFILE, PROVINCE_MAP, PROVINCE_NAMES} from '../data/tumainiData';

const VALID_PROVIDERS: ReadonlySet<string> = new Set<PaymentProvider>([
  'mpesa',
  'airtel',
  'orange',
  'afrimoney',
  'illicocash',
]);

const VALID_STATUSES: ReadonlySet<string> = new Set<BookingStatus>([
  'bloque',
  'termine_a_valider',
  'libere',
  'litige',
  'rembourse',
]);

const VALID_PROVINCES: ReadonlySet<string> = new Set<Province>(PROVINCE_NAMES);

const VALID_LANGUAGES: ReadonlySet<string> = new Set<AppLanguage>([
  'fr',
  'ln',
  'sw',
  'lua',
  'kg',
]);

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;

export function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(CONTROL_CHARS_RE, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

export function sanitizeMultilineText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function isValidProvince(value: unknown): value is Province {
  return typeof value === 'string' && VALID_PROVINCES.has(value);
}

export function isValidLanguage(value: unknown): value is AppLanguage {
  return typeof value === 'string' && VALID_LANGUAGES.has(value);
}

/**
 * Validates DRC phone numbers: accepts +243XXXXXXXXX (12 digits), 0XXXXXXXXX (10 digits), or 9 local digits.
 */
export function validateDrcPhone(raw: string): {valid: boolean; normalized: string} {
  const digits = raw.replace(/\D/g, '');
  let local = '';

  if (digits.startsWith('243') && digits.length === 12) {
    local = digits.slice(3);
  } else if (digits.startsWith('0') && digits.length === 10) {
    local = digits.slice(1);
  } else if (digits.length === 9) {
    local = digits;
  } else {
    return {valid: false, normalized: ''};
  }

  if (!/^[89]\d{8}$/.test(local)) {
    return {valid: false, normalized: ''};
  }

  const normalized = `+243 ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6, 9)}`;
  return {valid: true, normalized};
}

/**
 * Masks the middle digits of a phone number for safer display in receipts and overview screens.
 */
export function maskPhoneNumber(raw: string): string {
  const check = validateDrcPhone(raw);
  if (!check.valid) return '+243 ••• ••• •••';
  const digits = check.normalized.replace(/\D/g, '');
  return `+${digits.slice(0, 3)} ${digits.slice(3, 5)}• ••• ${digits.slice(9, 12)}`;
}

/**
 * Strictly validates tel: href values to avoid unsafe URL schemes.
 */
export function buildSafeTelHref(raw: string): string | null {
  const cleaned = raw.replace(/[^\d+]/g, '');
  if (!/^\+?\d{9,15}$/.test(cleaned)) {
    return null;
  }
  return `tel:${cleaned}`;
}

/**
 * Validates standard email format safely without catastrophic regex backtracking.
 */
export function isValidEmail(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 120) return false;
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmed);
}

/**
 * Builds a strictly validated WhatsApp click-to-chat URL for DRC / international phone numbers.
 */
export function buildSafeWhatsAppHref(raw: string, text?: string): string | null {
  const check = validateDrcPhone(raw);
  if (!check.valid) return null;
  const digits = check.normalized.replace(/\D/g, '');
  const base = `https://wa.me/${digits}`;
  if (!text) return base;
  return `${base}?text=${encodeURIComponent(sanitizeText(text, 200))}`;
}

/**
 * Builds a strictly validated mailto: href value.
 */
export function buildSafeMailtoHref(raw: string): string | null {
  const trimmed = raw.trim();
  if (!isValidEmail(trimmed)) return null;
  return `mailto:${trimmed}`;
}

/**
 * Allows only local relative asset paths or https URLs for images.
 */
export function isSafeImageUrl(url: unknown): url is string {
  if (typeof url !== 'string' || !url.trim()) return false;
  if (url.startsWith('/assets/')) return !url.includes('..');
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Computes TUMAINI's 1% retained fee and 99% refunded amount on mutual-agreement escrow refunds.
 */
export function computeRefundBreakdown(amountFc: number): {
  platformFeeFc: number;
  refundAmountFc: number;
} {
  const safeAmount = Math.max(0, Math.round(amountFc));
  const platformFeeFc = Math.floor((safeAmount + 50) / 100);
  return {
    platformFeeFc,
    refundAmountFc: safeAmount - platformFeeFc,
  };
}

/**
 * Generates collision-resistant booking/receipt codes using Web Crypto CSPRNG.
 */
export function generateSecureRef(prefix: string, bytesLength = 4): string {
  const buf = new Uint8Array(bytesLength);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(buf);
  } else {
    throw new Error('Secure random generator unavailable');
  }
  const hex = Array.from(buf, (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `${prefix}-${hex}`;
}

export function validateStoredProfile(raw: unknown): UserProfile {
  if (!raw || typeof raw !== 'object') return DEFAULT_USER_PROFILE;
  const obj = raw as Record<string, unknown>;
  const fullName = sanitizeText(obj.fullName, 80) || DEFAULT_USER_PROFILE.fullName;
  const firstName =
    sanitizeText(obj.firstName, 40) || fullName.split(/\s+/)[0] || DEFAULT_USER_PROFILE.firstName;
  const rawPhone = typeof obj.phone === 'string' ? obj.phone : '';
  const phoneCheck = validateDrcPhone(rawPhone);
  const province: Province = isValidProvince(obj.province)
    ? obj.province
    : DEFAULT_USER_PROFILE.province;
  const provinceInfo = PROVINCE_MAP[province];
  const quartier =
    sanitizeText(obj.quartier, 60) || provinceInfo.communes[0] || DEFAULT_USER_PROFILE.quartier;
  const language: AppLanguage = isValidLanguage(obj.language)
    ? obj.language
    : DEFAULT_USER_PROFILE.language;

  return {
    firstName,
    fullName,
    phone: phoneCheck.valid ? phoneCheck.normalized : DEFAULT_USER_PROFILE.phone,
    province,
    quartier,
    city: provinceInfo.capital,
    language,
  };
}

export function validateStoredBookings(raw: unknown, fallback: Booking[]): Booking[] {
  if (!Array.isArray(raw)) return fallback;
  const clean: Booking[] = [];
  for (const item of raw.slice(0, 100)) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const id = sanitizeText(obj.id, 40);
    const fundiId = sanitizeText(obj.fundiId, 60);
    const taskTitle = sanitizeText(obj.taskTitle, 120);
    const amountNum = Number(obj.amountFc);
    const status = typeof obj.status === 'string' ? obj.status : '';
    const provider = typeof obj.provider === 'string' ? obj.provider : '';
    const quartier = sanitizeText(obj.quartier, 60);
    const province: Province = isValidProvince(obj.province)
      ? obj.province
      : 'Haut-Katanga';

    if (
      !id ||
      !fundiId ||
      !taskTitle ||
      !Number.isFinite(amountNum) ||
      amountNum < 1000 ||
      amountNum > 5000000 ||
      !VALID_STATUSES.has(status) ||
      !VALID_PROVIDERS.has(provider) ||
      !quartier
    ) {
      continue;
    }

    const phoneStr = typeof obj.phone === 'string' ? obj.phone : '';
    const phoneCheck = validateDrcPhone(phoneStr);

    clean.push({
      id,
      fundiId,
      taskTitle,
      province,
      quartier,
      amountFc: Math.round(amountNum),
      provider: provider as PaymentProvider,
      phone: phoneCheck.valid ? phoneCheck.normalized : '+243 810 000 000',
      status: status as BookingStatus,
      createdAt: sanitizeText(obj.createdAt, 50) || 'Aujourd’hui',
      completedPhoto: isSafeImageUrl(obj.completedPhoto) ? obj.completedPhoto : undefined,
      completedCaption: sanitizeText(obj.completedCaption, 120) || 'Travail terminé',
      rating:
        typeof obj.rating === 'number' && obj.rating >= 1 && obj.rating <= 5
          ? Math.round(obj.rating)
          : undefined,
      reviewComment:
        typeof obj.reviewComment === 'string'
          ? sanitizeMultilineText(obj.reviewComment, 400)
          : undefined,
      issueReason:
        typeof obj.issueReason === 'string'
          ? sanitizeText(obj.issueReason, 80)
          : undefined,
      issueNote:
        typeof obj.issueNote === 'string'
          ? sanitizeMultilineText(obj.issueNote, 400)
          : undefined,
      clientRefundAgreed:
        typeof obj.clientRefundAgreed === 'boolean'
          ? obj.clientRefundAgreed
          : undefined,
      fundiRefundAgreed:
        typeof obj.fundiRefundAgreed === 'boolean'
          ? obj.fundiRefundAgreed
          : undefined,
      fundiProofNote:
        typeof obj.fundiProofNote === 'string'
          ? sanitizeMultilineText(obj.fundiProofNote, 400)
          : undefined,
      platformFeeFc:
        typeof obj.platformFeeFc === 'number' && Number.isFinite(obj.platformFeeFc) && obj.platformFeeFc >= 0
          ? Math.round(obj.platformFeeFc)
          : undefined,
      refundAmountFc:
        typeof obj.refundAmountFc === 'number' && Number.isFinite(obj.refundAmountFc) && obj.refundAmountFc >= 0
          ? Math.round(obj.refundAmountFc)
          : undefined,
      receiptRef: sanitizeText(obj.receiptRef, 40) || 'TMN-REF',
    });
  }
  return clean;
}

export function validateStoredFavorites(raw: unknown, fallback: string[]): string[] {
  if (!Array.isArray(raw)) return fallback;
  return raw
    .filter((id): id is string => typeof id === 'string' && /^[a-zA-Z0-9_-]{2,128}$/.test(id))
    .slice(0, 50);
}

export function validateStoredMessages(raw: unknown): Record<string, ChatMessage[]> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, ChatMessage[]> = {};
  for (const [fundiId, list] of Object.entries(raw as Record<string, unknown>)) {
    if (!/^[a-zA-Z0-9_-]{2,128}$/.test(fundiId) || !Array.isArray(list)) continue;
    result[fundiId] = list
      .slice(-100)
      .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
      .map((m) => ({
        id: sanitizeText(m.id, 40) || 'msg',
        sender: m.sender === 'fundi' ? ('fundi' as const) : ('user' as const),
        text: sanitizeMultilineText(m.text, 500),
        time: sanitizeText(m.time, 20),
      }))
      .filter((m) => m.text.length > 0);
  }
  return result;
}

export function validateStoredReviews(raw: unknown): Record<string, ReviewItem[]> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, ReviewItem[]> = {};
  for (const [fundiId, list] of Object.entries(raw as Record<string, unknown>)) {
    if (!/^[a-zA-Z0-9_-]{2,128}$/.test(fundiId) || !Array.isArray(list)) continue;
    result[fundiId] = list
      .slice(0, 50)
      .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
      .map((r) => {
        const ratingNum = Number(r.rating);
        const quartier = sanitizeText(r.quartier, 60) || 'Centre-Ville';
        const province = isValidProvince(r.province) ? r.province : undefined;
        return {
          id: sanitizeText(r.id, 40) || 'rev',
          author: sanitizeText(r.author, 50) || 'Voisin',
          quartier,
          province,
          rating: Number.isFinite(ratingNum)
            ? Math.min(5, Math.max(1, Math.round(ratingNum)))
            : 5,
          comment: sanitizeMultilineText(r.comment, 400),
          dateLabel: sanitizeText(r.dateLabel, 40) || 'Récent',
          verifiedNeighbor: Boolean(r.verifiedNeighbor),
        };
      })
      .filter((r) => r.comment.length > 0);
  }
  return result;
}
