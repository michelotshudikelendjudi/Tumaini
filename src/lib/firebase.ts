import {initializeApp} from 'firebase/app';
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getAuth,
  linkWithCredential,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  type User as FirebaseUser,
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
  computeRefundBreakdown,
  generateSecureRef,
  isValidEmail,
  isValidLanguage,
  isValidProvince,
  maskPhoneNumber,
  sanitizeMultilineText,
  sanitizeText,
  validateDrcPhone,
} from '../utils/validation';

export const ADMIN_EMAIL = 'michelotshudikelendjudi@gmail.com';

const firebaseConfig = __TUMAINI_FIREBASE_CONFIG__;
export const isFirebaseConfigured = Boolean(
  firebaseConfig?.apiKey &&
    firebaseConfig?.projectId &&
    firebaseConfig?.firestoreDatabaseId,
);

const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;
export const db = (
  app ? getFirestore(app, firebaseConfig.firestoreDatabaseId) : null
) as ReturnType<typeof getFirestore>;
export const auth = (app ? getAuth(app) : null) as ReturnType<typeof getAuth>;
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
  if (!isFirebaseConfigured || !db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export function mapAuthErrorToFrench(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as {code?: unknown}).code)
      : '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Adresse e-mail invalide.';
    case 'auth/email-already-in-use':
      return 'Un compte existe déjà avec cette adresse e-mail.';
    case 'auth/weak-password':
      return 'Mot de passe trop faible (minimum 6 à 8 caractères recommandés).';
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
      return 'E-mail ou mot de passe incorrect.';
    case 'auth/too-many-requests':
      return 'Trop de tentatives. Veuillez patienter quelques minutes avant de réessayer.';
    case 'auth/requires-recent-login':
      return 'Pour votre sécurité, reconnectez-vous puis modifiez votre mot de passe.';
    case 'auth/operation-not-allowed':
      return 'La connexion par e-mail/mot de passe doit être activée dans Firebase Console (Authentication → Sign-in method).';
    case 'auth/network-request-failed':
      return 'Erreur réseau. Vérifiez votre connexion Internet.';
    case 'auth/popup-closed-by-user':
      return 'Fenêtre de connexion fermée.';
    default:
      return error instanceof Error && error.message
        ? error.message
        : 'Impossible de finaliser cette opération.';
  }
}

export function hasPasswordProvider(user: FirebaseUser | null): boolean {
  if (!user) return false;
  return user.providerData.some((p) => p.providerId === 'password');
}

function requireAuth() {
  if (!isFirebaseConfigured || !auth) {
    throw new Error(
      'La connexion au compte nécessite la configuration Firebase (VITE_FIREBASE_* dans les secrets GitHub).',
    );
  }
  return auth;
}

export async function signInWithGoogle() {
  return signInWithPopup(requireAuth(), googleProvider);
}

export async function signUpWithEmailPassword(email: string, password: string) {
  const cleanEmail = email.trim().toLowerCase();
  if (!isValidEmail(cleanEmail)) {
    throw new Error('Adresse e-mail invalide.');
  }
  if (password.length < 8) {
    throw new Error('Choisissez un mot de passe d’au moins 8 caractères.');
  }
  const cred = await createUserWithEmailAndPassword(requireAuth(), cleanEmail, password);
  await sendEmailVerification(cred.user);
  return cred.user;
}

export async function signInWithEmailPassword(email: string, password: string) {
  const cleanEmail = email.trim().toLowerCase();
  if (!isValidEmail(cleanEmail)) {
    throw new Error('Adresse e-mail invalide.');
  }
  if (!password) {
    throw new Error('Entrez votre mot de passe.');
  }
  const cred = await signInWithEmailAndPassword(requireAuth(), cleanEmail, password);
  return cred.user;
}

export async function sendPasswordReset(email: string): Promise<void> {
  const cleanEmail = email.trim().toLowerCase();
  if (!isValidEmail(cleanEmail)) {
    throw new Error('Entrez une adresse e-mail valide pour recevoir le lien.');
  }
  await sendPasswordResetEmail(requireAuth(), cleanEmail);
}

export async function resendVerificationEmail(): Promise<void> {
  const user = requireAuth().currentUser;
  if (!user) throw new Error('Vous devez être connecté.');
  await sendEmailVerification(user);
}

export async function reloadCurrentUser(): Promise<FirebaseUser | null> {
  if (!isFirebaseConfigured || !auth) return null;
  const user = auth.currentUser;
  if (!user) return null;
  await reload(user);
  return auth.currentUser;
}

export async function changeOrSetUserPassword(params: {
  currentPassword: string;
  newPassword: string;
}): Promise<'updated' | 'linked'> {
  const user = auth.currentUser;
  if (!user || !user.email) {
    throw new Error('Connectez-vous à votre compte pour gérer votre mot de passe.');
  }
  if (params.newPassword.length < 8) {
    throw new Error('Le nouveau mot de passe doit contenir au moins 8 caractères.');
  }

  if (hasPasswordProvider(user)) {
    if (!params.currentPassword) {
      throw new Error('Saisissez votre mot de passe actuel.');
    }
    const credential = EmailAuthProvider.credential(user.email, params.currentPassword);
    await reauthenticateWithCredential(user, credential);
    await updatePassword(user, params.newPassword);
    return 'updated';
  }

  const newCredential = EmailAuthProvider.credential(user.email, params.newPassword);
  try {
    await linkWithCredential(user, newCredential);
  } catch (err) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as {code?: unknown}).code)
        : '';
    if (code === 'auth/requires-recent-login') {
      await reauthenticateWithPopup(user, googleProvider);
      await linkWithCredential(user, newCredential);
    } else {
      throw err;
    }
  }
  return 'linked';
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

export interface CloudFundiContactDoc {
  fundiId: string;
  ownerUid: string;
  phone: string;
  whatsapp: string;
  publicEmail: string;
  allowPublicContact: boolean;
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
  whatsapp?: string;
  publicEmail?: string;
  allowPublicContact?: boolean;
  existing?: CloudFundiDoc | null;
}): Promise<void> {
  const phoneCheck = validateDrcPhone(params.phone);
  if (!phoneCheck.valid) {
    throw new Error('Numéro de téléphone RDC invalide (+243 8XX / 9XX...).');
  }
  const rawWhatsapp = (params.whatsapp ?? '').trim();
  let normalizedWhatsapp = '';
  if (rawWhatsapp) {
    const waCheck = validateDrcPhone(rawWhatsapp);
    if (!waCheck.valid) {
      throw new Error('Numéro WhatsApp RDC invalide (+243 8XX / 9XX...).');
    }
    normalizedWhatsapp = waCheck.normalized;
  }
  const cleanPublicEmail = (params.publicEmail ?? '').trim().toLowerCase().slice(0, 120);
  if (cleanPublicEmail && !isValidEmail(cleanPublicEmail)) {
    throw new Error('Adresse e-mail de contact publique invalide.');
  }
  const allowPublicContact = params.allowPublicContact !== false;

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

  const contactPayload = {
    fundiId: params.uid,
    ownerUid: params.uid,
    phone: phoneCheck.normalized,
    whatsapp: normalizedWhatsapp,
    publicEmail: cleanPublicEmail,
    allowPublicContact,
    updatedAt: serverTimestamp(),
  };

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
    batch.set(contactRef, contactPayload, {merge: true});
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
    batch.set(contactRef, contactPayload);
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
  if (!isFirebaseConfigured || !db) return [];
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

export async function fetchPublicFundiById(fundiId: string): Promise<CloudFundiDoc | null> {
  if (!isFirebaseConfigured || !db) return null;
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(fundiId)) return null;
  const path = `public_fundis/${fundiId}`;
  try {
    const snap = await getDoc(doc(db, 'public_fundis', fundiId));
    if (!snap.exists()) return null;
    return mapFundiDoc(snap.id, snap.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchFundiContact(fundiId: string): Promise<string | null> {
  const details = await fetchFundiContactDetails(fundiId);
  return details?.phone ?? null;
}

export async function fetchFundiContactDetails(
  fundiId: string,
): Promise<CloudFundiContactDoc | null> {
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(fundiId)) return null;
  const path = `fundi_contacts/${fundiId}`;
  try {
    const snap = await getDoc(doc(db, 'fundi_contacts', fundiId));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      fundiId: String(d.fundiId || fundiId),
      ownerUid: String(d.ownerUid || ''),
      phone: String(d.phone || ''),
      whatsapp: typeof d.whatsapp === 'string' ? d.whatsapp : '',
      publicEmail: typeof d.publicEmail === 'string' ? d.publicEmail : '',
      allowPublicContact: d.allowPublicContact !== false,
    };
  } catch {
    // Contact may be restricted when allowPublicContact is false and visitor is unauthenticated
    return null;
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
        clientRefundAgreed:
          typeof data.clientRefundAgreed === 'boolean' ? data.clientRefundAgreed : undefined,
        fundiRefundAgreed:
          typeof data.fundiRefundAgreed === 'boolean' ? data.fundiRefundAgreed : undefined,
        fundiProofNote:
          typeof data.fundiProofNote === 'string' ? data.fundiProofNote : undefined,
        platformFeeFc:
          typeof data.platformFeeFc === 'number' ? data.platformFeeFc : undefined,
        refundAmountFc:
          typeof data.refundAmountFc === 'number' ? data.refundAmountFc : undefined,
        receiptRef: String(data.receiptRef || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchRefundedBookingsForAdmin(): Promise<CloudBookingDoc[]> {
  const path = 'bookings';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'rembourse'),
      limit(100),
    );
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
        createdAt: 'Remboursé',
        completedCaption: String(data.completedCaption || 'Travail terminé'),
        issueReason: typeof data.issueReason === 'string' ? data.issueReason : undefined,
        issueNote: typeof data.issueNote === 'string' ? data.issueNote : undefined,
        clientRefundAgreed:
          typeof data.clientRefundAgreed === 'boolean' ? data.clientRefundAgreed : undefined,
        fundiRefundAgreed:
          typeof data.fundiRefundAgreed === 'boolean' ? data.fundiRefundAgreed : undefined,
        fundiProofNote:
          typeof data.fundiProofNote === 'string' ? data.fundiProofNote : undefined,
        platformFeeFc:
          typeof data.platformFeeFc === 'number' ? data.platformFeeFc : undefined,
        refundAmountFc:
          typeof data.refundAmountFc === 'number' ? data.refundAmountFc : undefined,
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
      clientRefundAgreed: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function workerSubmitDisputeProof(
  bookingId: string,
  proofNote: string,
) {
  const cleanProof = sanitizeMultilineText(proofNote, 400);
  if (cleanProof.length < 5) {
    throw new Error('Décrivez votre preuve en au moins 5 caractères.');
  }
  const path = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      fundiProofNote: cleanProof,
      fundiRefundAgreed: false,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function workerApproveMutualRefund(
  bookingId: string,
  amountFc: number,
  note?: string,
) {
  const {platformFeeFc, refundAmountFc} = computeRefundBreakdown(amountFc);
  const path = `bookings/${bookingId}`;
  const payload: Record<string, unknown> = {
    status: 'rembourse',
    fundiRefundAgreed: true,
    platformFeeFc,
    refundAmountFc,
    updatedAt: serverTimestamp(),
  };
  if (note && note.trim().length > 0) {
    payload.fundiProofNote = sanitizeMultilineText(note, 400);
  }
  try {
    await updateDoc(doc(db, 'bookings', bookingId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminResolveRefund(
  bookingId: string,
  amountFc: number,
  reasonNote?: string,
) {
  const {platformFeeFc, refundAmountFc} = computeRefundBreakdown(amountFc);
  const path = `bookings/${bookingId}`;
  const payload: Record<string, unknown> = {
    status: 'rembourse',
    platformFeeFc,
    refundAmountFc,
    updatedAt: serverTimestamp(),
  };
  if (reasonNote && reasonNote.trim().length > 0) {
    payload.issueNote = sanitizeMultilineText(reasonNote, 400);
  }
  try {
    await updateDoc(doc(db, 'bookings', bookingId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
