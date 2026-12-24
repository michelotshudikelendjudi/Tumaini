import {initializeApp} from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  AppLanguage,
  Booking,
  PaymentProvider,
  Province,
  Quartier,
  ServiceId,
  UserProfile,
} from '../types/tumaini';
import {getProvinceInfo} from '../data/drcProvinces';
import {
  generateSecureRef,
  isValidLanguage,
  isValidProvince,
  maskPhoneNumber,
  sanitizeMultilineText,
  sanitizeText,
  validateDrcPhone,
} from '../utils/validation';

export const ADMIN_EMAIL = 'michelotshudikelendjudi@gmail.com';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({prompt: 'select_account'});

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutUser() {
  return signOut(auth);
}

export interface CloudUserDoc extends UserProfile {
  uid: string;
  role: 'client' | 'fundi';
  favoriteFundis: string[];
}

export interface CloudFundiDoc {
  fundiId: string;
  ownerUid: string;
  name: string;
  specialty: string;
  serviceId: ServiceId;
  province: Province;
  quartier: Quartier;
  yearsExp: number;
  availability: 'now' | '30min';
  startingPriceFc: number;
  bio: string;
  verifiedId: boolean;
  rating: number;
  reviewCount: number;
  jobsCompleted: number;
  avatarBg: string;
  initials: string;
}

export async function fetchUserDoc(uid: string): Promise<CloudUserDoc | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    const province: Province = isValidProvince(d.province) ? d.province : 'Haut-Katanga';
    const language: AppLanguage = isValidLanguage(d.language) ? d.language : 'fr';
    const provinceInfo = getProvinceInfo(province);
    return {
      uid: String(d.uid),
      role: d.role === 'fundi' ? 'fundi' : 'client',
      firstName: String(d.firstName || 'Amina'),
      fullName: String(d.fullName || 'Utilisateur'),
      phone: String(d.phone || ''),
      province,
      quartier: sanitizeText(String(d.quartier || provinceInfo.communes[0] || 'Centre-Ville'), 60) || 'Centre-Ville',
      city: provinceInfo.capital,
      language,
      favoriteFundis: Array.isArray(d.favoriteFundis) ? d.favoriteFundis : [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createUserDoc(params: {
  uid: string;
  role: 'client' | 'fundi';
  fullName: string;
  phone: string;
  province: Province;
  quartier: Quartier;
  language: AppLanguage;
}): Promise<CloudUserDoc> {
  const cleanFull = sanitizeText(params.fullName, 80);
  const firstName = sanitizeText(cleanFull.split(/\s+/)[0] || 'Utilisateur', 40);
  const phoneCheck = validateDrcPhone(params.phone);
  const cleanQuartier = sanitizeText(params.quartier, 60) || getProvinceInfo(params.province).communes[0] || 'Centre-Ville';
  const safeProvince: Province = isValidProvince(params.province) ? params.province : 'Haut-Katanga';
  const safeLang: AppLanguage = isValidLanguage(params.language) ? params.language : 'fr';
  if (!cleanFull || !phoneCheck.valid) {
    throw new Error('Veuillez renseigner un nom et un numéro RDC (+243) valides.');
  }

  const payload = {
    uid: params.uid,
    role: params.role,
    fullName: cleanFull,
    firstName,
    phone: phoneCheck.normalized,
    province: safeProvince,
    quartier: cleanQuartier,
    language: safeLang,
    favoriteFundis: [] as string[],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const path = `users/${params.uid}`;
  try {
    await setDoc(doc(db, 'users', params.uid), payload);
    return {
      uid: params.uid,
      role: params.role,
      fullName: cleanFull,
      firstName,
      phone: phoneCheck.normalized,
      province: safeProvince,
      quartier: cleanQuartier,
      city: getProvinceInfo(safeProvince).capital,
      language: safeLang,
      favoriteFundis: [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUserDoc(
  uid: string,
  updates: {
    fullName: string;
    phone: string;
    province: Province;
    quartier: Quartier;
    language: AppLanguage;
    favoriteFundis: string[];
  },
): Promise<void> {
  const cleanFull = sanitizeText(updates.fullName, 80);
  const firstName = sanitizeText(cleanFull.split(/\s+/)[0] || 'Utilisateur', 40);
  const phoneCheck = validateDrcPhone(updates.phone);
  const safeProvince: Province = isValidProvince(updates.province) ? updates.province : 'Haut-Katanga';
  const safeLang: AppLanguage = isValidLanguage(updates.language) ? updates.language : 'fr';
  const cleanQuartier = sanitizeText(updates.quartier, 60) || getProvinceInfo(safeProvince).communes[0] || 'Centre-Ville';
  if (!cleanFull || !phoneCheck.valid) {
    throw new Error('Veuillez renseigner un nom et un numéro RDC (+243) valides.');
  }

  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      fullName: cleanFull,
      firstName,
      phone: phoneCheck.normalized,
      province: safeProvince,
      quartier: cleanQuartier,
      language: safeLang,
      favoriteFundis: updates.favoriteFundis.slice(0, 50),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveWorkerProfile(params: {
  uid: string;
  name: string;
  specialty: string;
  serviceId: ServiceId;
  province: Province;
  quartier: Quartier;
  yearsExp: number;
  availability: 'now' | '30min';
  startingPriceFc: number;
  bio: string;
  phone: string;
  existing?: CloudFundiDoc | null;
}): Promise<void> {
  const phoneCheck = validateDrcPhone(params.phone);
  if (!phoneCheck.valid) {
    throw new Error('Numéro Mobile Money RDC invalide (+243 8XX / 9XX...).');
  }
  const cleanName = sanitizeText(params.name, 80);
  const cleanSpecialty = sanitizeText(params.specialty, 60);
  const cleanBio = sanitizeMultilineText(params.bio, 400);
  const safeProvince: Province = isValidProvince(params.province) ? params.province : 'Haut-Katanga';
  const cleanQuartier = sanitizeText(params.quartier, 60) || getProvinceInfo(safeProvince).communes[0] || 'Centre-Ville';
  const safeYears = Math.min(60, Math.max(0, Math.round(params.yearsExp)));
  const safePrice = Math.min(5000000, Math.max(1000, Math.round(params.startingPriceFc)));
  const initials = cleanName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'F';

  const batch = writeBatch(db);
  const publicRef = doc(db, 'public_fundis', params.uid);
  const contactRef = doc(db, 'fundi_contacts', params.uid);

  if (params.existing) {
    batch.update(publicRef, {
      name: cleanName,
      specialty: cleanSpecialty,
      serviceId: params.serviceId,
      province: safeProvince,
      quartier: cleanQuartier,
      yearsExp: safeYears,
      availability: params.availability,
      startingPriceFc: safePrice,
      bio: cleanBio,
      avatarBg: params.existing.avatarBg,
      initials,
      updatedAt: serverTimestamp(),
    });
    batch.set(
      contactRef,
      {
        fundiId: params.uid,
        ownerUid: params.uid,
        phone: phoneCheck.normalized,
        updatedAt: serverTimestamp(),
      },
      {merge: true},
    );
  } else {
    batch.set(publicRef, {
      fundiId: params.uid,
      ownerUid: params.uid,
      name: cleanName,
      specialty: cleanSpecialty,
      serviceId: params.serviceId,
      province: safeProvince,
      quartier: cleanQuartier,
      yearsExp: safeYears,
      availability: params.availability,
      startingPriceFc: safePrice,
      bio: cleanBio,
      verifiedId: false, // Cannot self-verify; requires admin approval
      rating: 0,
      reviewCount: 0,
      jobsCompleted: 0,
      avatarBg: '#0B7A3E',
      initials,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(contactRef, {
      fundiId: params.uid,
      ownerUid: params.uid,
      phone: phoneCheck.normalized,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `public_fundis/${params.uid}`);
  }
}

function mapFundiDoc(id: string, data: Record<string, unknown>): CloudFundiDoc {
  const province: Province = isValidProvince(data.province) ? data.province : 'Haut-Katanga';
  return {
    fundiId: String(data.fundiId || id),
    ownerUid: String(data.ownerUid || ''),
    name: String(data.name || ''),
    specialty: String(data.specialty || ''),
    serviceId: (data.serviceId as ServiceId) || 'autres',
    province,
    quartier: sanitizeText(String(data.quartier || getProvinceInfo(province).communes[0] || 'Centre-Ville'), 60) || 'Centre-Ville',
    yearsExp: Number(data.yearsExp || 0),
    availability: data.availability === '30min' ? '30min' : 'now',
    startingPriceFc: Number(data.startingPriceFc || 5000),
    bio: String(data.bio || ''),
    verifiedId: Boolean(data.verifiedId),
    rating: Number(data.rating || 0),
    reviewCount: Number(data.reviewCount || 0),
    jobsCompleted: Number(data.jobsCompleted || 0),
    avatarBg: String(data.avatarBg || '#0B7A3E'),
    initials: String(data.initials || 'FN'),
  };
}

export async function fetchPublicFundis(): Promise<CloudFundiDoc[]> {
  const path = 'public_fundis';
  try {
    const q = query(
      collection(db, path),
      where('verifiedId', '==', true),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapFundiDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchMyFundiCard(uid: string): Promise<CloudFundiDoc | null> {
  const path = `public_fundis/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'public_fundis', uid));
    if (!snap.exists()) return null;
    return mapFundiDoc(snap.id, snap.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchAllFundisForAdmin(): Promise<CloudFundiDoc[]> {
  const path = 'public_fundis';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapFundiDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchFundiContact(fundiId: string): Promise<string | null> {
  if (!auth.currentUser?.emailVerified) return null;
  const path = `fundi_contacts/${fundiId}`;
  try {
    const snap = await getDoc(doc(db, 'fundi_contacts', fundiId));
    if (!snap.exists()) return null;
    return String(snap.data().phone || '');
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function adminSetFundiVerified(
  fundiId: string,
  verified: boolean,
): Promise<void> {
  const path = `public_fundis/${fundiId}`;
  try {
    await updateDoc(doc(db, 'public_fundis', fundiId), {
      verifiedId: verified,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export interface CloudBookingDoc extends Booking {
  clientUid: string;
  clientName: string;
  fundiOwnerUid: string;
  fundiName: string;
  phoneMasked: string;
}

export async function createCloudBooking(params: {
  clientUid: string;
  clientName: string;
  fundiId: string;
  fundiOwnerUid: string;
  fundiName: string;
  taskTitle: string;
  province: Province;
  quartier: Quartier;
  amountFc: number;
  provider: PaymentProvider;
  phone: string;
}): Promise<string> {
  const id = generateSecureRef('TMN-2026', 4);
  const receiptRef = generateSecureRef('RCP', 4);
  const phoneMasked = maskPhoneNumber(params.phone);
  const safeProvince: Province = isValidProvince(params.province) ? params.province : 'Haut-Katanga';
  const cleanQuartier = sanitizeText(params.quartier, 60) || getProvinceInfo(safeProvince).communes[0] || 'Centre-Ville';
  const path = `bookings/${id}`;

  try {
    await setDoc(doc(db, 'bookings', id), {
      id,
      clientUid: params.clientUid,
      clientName: sanitizeText(params.clientName, 80),
      fundiId: params.fundiId,
      fundiOwnerUid: params.fundiOwnerUid,
      fundiName: sanitizeText(params.fundiName, 80),
      taskTitle: sanitizeText(params.taskTitle, 120),
      province: safeProvince,
      quartier: cleanQuartier,
      amountFc: Math.round(params.amountFc),
      provider: params.provider,
      phoneMasked,
      status: 'bloque',
      completedCaption: sanitizeText(`${params.taskTitle} en cours`, 120),
      receiptRef,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchBookingsForUser(
  uid: string,
  role: 'client' | 'fundi',
): Promise<CloudBookingDoc[]> {
  const field = role === 'fundi' ? 'fundiOwnerUid' : 'clientUid';
  const path = 'bookings';
  try {
    const q = query(collection(db, path), where(field, '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const province: Province = isValidProvince(data.province) ? data.province : 'Haut-Katanga';
      return {
        id: String(data.id || d.id),
        clientUid: String(data.clientUid || ''),
        clientName: String(data.clientName || ''),
        fundiId: String(data.fundiId || ''),
        fundiOwnerUid: String(data.fundiOwnerUid || ''),
        fundiName: String(data.fundiName || ''),
        taskTitle: String(data.taskTitle || ''),
        province,
        quartier: sanitizeText(String(data.quartier || getProvinceInfo(province).communes[0] || 'Centre-Ville'), 60) || 'Centre-Ville',
        amountFc: Number(data.amountFc || 0),
        provider: (data.provider as PaymentProvider) || 'mpesa',
        phone: String(data.phoneMasked || ''),
        phoneMasked: String(data.phoneMasked || ''),
        status: data.status as Booking['status'],
        createdAt: 'Synchronisé',
        completedCaption: String(data.completedCaption || 'Travail terminé'),
        rating: typeof data.rating === 'number' ? data.rating : undefined,
        reviewComment: typeof data.reviewComment === 'string' ? data.reviewComment : undefined,
        issueReason: typeof data.issueReason === 'string' ? data.issueReason : undefined,
        issueNote: typeof data.issueNote === 'string' ? data.issueNote : undefined,
        receiptRef: String(data.receiptRef || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function workerMarkBookingDone(bookingId: string, caption: string) {
  const path = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status: 'termine_a_valider',
      completedCaption: sanitizeText(caption, 120) || 'Travail terminé',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function clientReleaseBooking(
  bookingId: string,
  rating: number,
  comment: string,
) {
  const safeRating = Math.min(5, Math.max(1, Math.round(rating)));
  const path = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status: 'libere',
      rating: safeRating,
      reviewComment: sanitizeMultilineText(comment, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function clientReportBookingIssue(
  bookingId: string,
  reason: string,
  note: string,
) {
  const path = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status: 'litige',
      issueReason: sanitizeText(reason, 80),
      issueNote: sanitizeMultilineText(note, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
