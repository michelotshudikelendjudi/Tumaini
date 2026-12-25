/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useMemo, useState} from 'react';
import {onAuthStateChanged, type User as FirebaseUser} from 'firebase/auth';
import {AccountScreen} from './components/AccountScreen';
import {ErrorBoundary} from './components/ErrorBoundary';
import {FundiListScreen} from './components/FundiListScreen';
import {FundiProfileScreen} from './components/FundiProfileScreen';
import {HelpAssistant} from './components/HelpAssistant';
import {HomeScreen} from './components/HomeScreen';
import {DesktopTopBar, MobileBottomNav} from './components/Navigation';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PaymentScreen} from './components/PaymentScreen';
import {RequestsScreen} from './components/RequestsScreen';
import {SplashScreen} from './components/SplashScreen';
import {VoiceSearchScreen} from './components/VoiceSearchScreen';
import {WorkCompletionScreen} from './components/WorkCompletionScreen';
import {getProvinceInfo} from './data/drcProvinces';
import {
  DEFAULT_USER_PROFILE,
  FUNDIS,
  INITIAL_BOOKINGS,
  STORAGE_KEYS,
} from './data/tumainiData';
import {
  ADMIN_EMAIL,
  adminResolveRefund,
  adminSetFundiVerified,
  auth,
  clientReleaseBooking,
  clientReportBookingIssue,
  createCloudBooking,
  createUserDoc,
  fetchAllFundisForAdmin,
  fetchBookingsForUser,
  fetchMyFundiCard,
  fetchPublicFundiById,
  fetchPublicFundis,
  fetchRefundedBookingsForAdmin,
  fetchUserDoc,
  isFirebaseConfigured,
  saveWorkerProfile,
  sendPasswordReset,
  signInWithEmailPassword,
  signInWithGoogle,
  signOutUser,
  signUpWithEmailPassword,
  updateUserDoc,
  workerApproveMutualRefund,
  workerMarkBookingDone,
  workerSubmitDisputeProof,
  type CloudFundiDoc,
  type CloudUserDoc,
} from './lib/firebase';
import {
  computeRefundBreakdown,
  generateSecureRef,
  sanitizeMultilineText,
  sanitizeText,
  validateDrcPhone,
  validateStoredBookings,
  validateStoredFavorites,
  validateStoredMessages,
  validateStoredProfile,
  validateStoredReviews,
} from './utils/validation';
import type {
  AppLanguage,
  Booking,
  ChatMessage,
  Fundi,
  PaymentProvider,
  Province,
  Quartier,
  ReviewItem,
  ScreenId,
  ServiceId,
  ServicePackage,
  UserProfile,
} from './types/tumaini';

function readStored<T>(key: string, fallback: T, validator: (raw: unknown) => T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return validator(parsed);
  } catch {
    return fallback;
  }
}

function cloudFundiToFundi(doc: CloudFundiDoc): Fundi {
  const provInfo = getProvinceInfo(doc.province);
  return {
    id: doc.fundiId,
    name: doc.name,
    specialty: doc.specialty,
    serviceId: doc.serviceId,
    province: doc.province,
    city: provInfo.capital,
    quartier: doc.quartier,
    distanceKm: 1.4,
    rating: doc.rating || 0,
    reviewCount: doc.reviewCount || 0,
    jobsCompleted: doc.jobsCompleted || 0,
    yearsExp: doc.yearsExp,
    availability: doc.availability,
    availabilityLabel: doc.availability === 'now' ? 'Disponible' : 'Dans 30 min',
    startingPriceFc: doc.startingPriceFc,
    phone: '',
    isCloudProfile: true,
    avatarBg: doc.avatarBg,
    initials: doc.initials,
    bio: doc.bio,
    verifiedId: doc.verifiedId,
    verifiedPolice: doc.verifiedId,
    zones: [doc.quartier, provInfo.capital],
    mapPos: provInfo.mapPos,
    packages: [
      {
        id: 'standard',
        title: `Intervention ${doc.specialty}`,
        priceFc: doc.startingPriceFc,
        duration: '1h – 2h',
      },
    ],
    reviews: [],
    works: [],
  };
}

function TumainiApp() {
  const [screen, setScreen] = useState<ScreenId>('home');
  const [previousScreen, setPreviousScreen] = useState<ScreenId>('home');

  // Firebase Auth & Firestore state
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);
  const [, setAuthVersion] = useState(0);
  const [cloudUser, setCloudUser] = useState<CloudUserDoc | null>(null);
  const [cloudFundis, setCloudFundis] = useState<CloudFundiDoc[]>([]);
  const [cloudBookings, setCloudBookings] = useState<Booking[] | null>(null);
  const [adminRefundedBookings, setAdminRefundedBookings] = useState<Booking[]>([]);

  // Local preview state (used when not signed in)
  const [localProfile, setLocalProfile] = useState<UserProfile>(() =>
    readStored<UserProfile>(STORAGE_KEYS.profile, DEFAULT_USER_PROFILE, validateStoredProfile),
  );
  const [localBookings, setLocalBookings] = useState<Booking[]>(() =>
    readStored<Booking[]>(STORAGE_KEYS.bookings, INITIAL_BOOKINGS, (raw) =>
      validateStoredBookings(raw, INITIAL_BOOKINGS),
    ),
  );
  const [localFavorites, setLocalFavorites] = useState<string[]>(() =>
    readStored<string[]>(STORAGE_KEYS.favorites, ['jean-mukamba'], (raw) =>
      validateStoredFavorites(raw, ['jean-mukamba']),
    ),
  );
  const [messagesByFundi, setMessagesByFundi] = useState<Record<string, ChatMessage[]>>(() =>
    readStored<Record<string, ChatMessage[]>>(STORAGE_KEYS.messages, {}, validateStoredMessages),
  );
  const [reviewsByFundi, setReviewsByFundi] = useState<Record<string, ReviewItem[]>>(() =>
    readStored<Record<string, ReviewItem[]>>(STORAGE_KEYS.customReviews, {}, validateStoredReviews),
  );

  // Navigation context
  const [listServiceFilter, setListServiceFilter] = useState<ServiceId | 'all'>('all');
  const [listProvinceFilter, setListProvinceFilter] = useState<Province | 'all'>('all');
  const [listQuery, setListQuery] = useState('');
  const [selectedFundiId, setSelectedFundiId] = useState<string>(FUNDIS[0].id);
  const [selectedPackage, setSelectedPackage] = useState<ServicePackage | undefined>(
    undefined,
  );
  const [activeBookingId, setActiveBookingId] = useState<string>(INITIAL_BOOKINGS[0].id);

  const isAdmin = Boolean(
    authUser?.emailVerified && authUser.email === ADMIN_EMAIL,
  );

  // Merge live Firestore fundis with built-in showcase directory
  const allFundis = useMemo(() => {
    const liveCards = cloudFundis.map(cloudFundiToFundi);
    const liveIds = new Set(liveCards.map((f) => f.id));
    return [...liveCards, ...FUNDIS.filter((f) => !liveIds.has(f.id))];
  }, [cloudFundis]);

  const selectedFundi =
    allFundis.find((f) => f.id === selectedFundiId) ?? allFundis[0] ?? FUNDIS[0];

  const profile: UserProfile = cloudUser ?? localProfile;
  const favorites: string[] = cloudUser ? cloudUser.favoriteFundis : localFavorites;
  const bookings: Booking[] =
    authUser && cloudUser && cloudBookings ? cloudBookings : localBookings;

  async function refreshCloudFundis(user: FirebaseUser | null, role?: 'client' | 'fundi') {
    const publicList = await fetchPublicFundis();
    const userIsAdmin = Boolean(user?.emailVerified && user.email === ADMIN_EMAIL);

    if (userIsAdmin) {
      const [adminList, refundedList] = await Promise.all([
        fetchAllFundisForAdmin(),
        fetchRefundedBookingsForAdmin().catch(() => []),
      ]);
      setCloudFundis(adminList);
      setAdminRefundedBookings(refundedList);
      return;
    }

    if (user && role === 'fundi') {
      const ownCard = await fetchMyFundiCard(user.uid);
      if (ownCard && !publicList.some((f) => f.fundiId === ownCard.fundiId)) {
        setCloudFundis([ownCard, ...publicList]);
        return;
      }
    }

    setCloudFundis(publicList);
  }

  // Load verified public worker cards once at startup + handle direct read-only profile link (?fundi=<id>)
  useEffect(() => {
    let active = true;
    const sharedFundiId = new URLSearchParams(window.location.search).get('fundi');

    fetchPublicFundis()
      .then(async (list) => {
        if (!active) return;
        let combined = list;
        if (sharedFundiId && /^[a-zA-Z0-9_-]{1,128}$/.test(sharedFundiId)) {
          const existsInList = list.some((f) => f.fundiId === sharedFundiId);
          if (!existsInList && !FUNDIS.some((f) => f.id === sharedFundiId)) {
            const directCard = await fetchPublicFundiById(sharedFundiId).catch(() => null);
            if (directCard) {
              combined = [directCard, ...list];
            }
          }
          if (active) {
            setSelectedFundiId(sharedFundiId);
            setScreen('profile');
          }
        }
        if (active) setCloudFundis(combined);
      })
      .catch(() => {
        if (active && sharedFundiId && FUNDIS.some((f) => f.id === sharedFundiId)) {
          setSelectedFundiId(sharedFundiId);
          setScreen('profile');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  // Auth readiness gate
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setCloudUser(null);
      setCloudBookings(null);
      setAdminRefundedBookings([]);
      setAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (!user) {
        setCloudUser(null);
        setCloudBookings(null);
        setAdminRefundedBookings([]);
        setAuthReady(true);
        return;
      }

      try {
        const docProfile = await fetchUserDoc(user.uid);
        setCloudUser(docProfile);
        if (docProfile) {
          const userBookings = await fetchBookingsForUser(user.uid, docProfile.role);
          setCloudBookings(userBookings);
          await refreshCloudFundis(user, docProfile.role);
        } else {
          setCloudBookings([]);
        }
      } catch {
        setCloudUser(null);
        setCloudBookings([]);
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  // Persist preview-only local data
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(localProfile));
    } catch {
      // ignore storage quota
    }
  }, [localProfile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(localBookings));
    } catch {
      // ignore storage quota
    }
  }, [localBookings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(localFavorites));
    } catch {
      // ignore storage quota
    }
  }, [localFavorites]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(messagesByFundi));
    } catch {
      // ignore storage quota
    }
  }, [messagesByFundi]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.customReviews, JSON.stringify(reviewsByFundi));
    } catch {
      // ignore storage quota
    }
  }, [reviewsByFundi]);

  function navigateTo(next: ScreenId) {
    setPreviousScreen(screen);
    setScreen(next);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }

  function handleOpenSearch(serviceId: ServiceId | 'all' = 'all', query = '') {
    setListServiceFilter(serviceId);
    setListProvinceFilter('all');
    setListQuery(query);
    navigateTo('list');
  }

  function handleVoiceSearchApplied(
    serviceId: ServiceId | 'all',
    province?: Province | null,
    quartier?: Quartier | null,
    rawQuery?: string,
  ) {
    if (province || quartier) {
      const nextProv = province ?? profile.province;
      const nextQuartier =
        quartier ?? getProvinceInfo(nextProv).communes[0] ?? profile.quartier;
      setLocalProfile((prev) => ({
        ...prev,
        province: nextProv,
        city: getProvinceInfo(nextProv).capital,
        quartier: nextQuartier,
      }));
      if (province) {
        setListProvinceFilter(province);
      } else {
        setListProvinceFilter('all');
      }
    } else {
      setListProvinceFilter('all');
    }
    setListServiceFilter(serviceId);
    setListQuery(serviceId === 'all' ? rawQuery ?? '' : '');
    navigateTo('list');
  }

  function handleSelectFundi(fundi: Fundi) {
    setSelectedFundiId(fundi.id);
    setSelectedPackage(fundi.packages[0]);
    navigateTo('profile');
  }

  function handleBookFundi(fundi: Fundi, pkg?: ServicePackage) {
    setSelectedFundiId(fundi.id);
    setSelectedPackage(pkg ?? fundi.packages[0]);
    navigateTo('payment');
  }

  async function handleToggleFavorite(fundiId: string) {
    if (authUser && cloudUser) {
      const nextFavs = cloudUser.favoriteFundis.includes(fundiId)
        ? cloudUser.favoriteFundis.filter((id) => id !== fundiId)
        : [...cloudUser.favoriteFundis, fundiId];
      setCloudUser({...cloudUser, favoriteFundis: nextFavs});
      await updateUserDoc(authUser.uid, {
        fullName: cloudUser.fullName,
        phone: cloudUser.phone,
        province: cloudUser.province,
        quartier: cloudUser.quartier,
        language: cloudUser.language,
        favoriteFundis: nextFavs,
      });
      return;
    }

    setLocalFavorites((prev) =>
      prev.includes(fundiId) ? prev.filter((id) => id !== fundiId) : [...prev, fundiId],
    );
  }

  function handleSendMessage(fundiId: string, text: string) {
    const cleanText = sanitizeMultilineText(text, 500);
    if (!cleanText) return;
    const nowLabel = new Date().toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const fundi = allFundis.find((f) => f.id === fundiId);
    const userMsg: ChatMessage = {
      id: generateSecureRef('MSG', 4),
      sender: 'user',
      text: cleanText,
      time: nowLabel,
    };

    setMessagesByFundi((prev) => ({
      ...prev,
      [fundiId]: [...(prev[fundiId] ?? []).slice(-99), userMsg],
    }));

    window.setTimeout(() => {
      const reply: ChatMessage = {
        id: generateSecureRef('REP', 4),
        sender: 'fundi',
        text: fundi
          ? `Merci ${profile.firstName} ! Je suis disponible vers ${fundi.quartier}. Vous pouvez réserver directement sur Tumaini pour bloquer le tarif.`
          : 'Merci pour votre message, je vous réponds tout de suite.',
        time: new Date().toLocaleTimeString('fr-FR', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setMessagesByFundi((prev) => ({
        ...prev,
        [fundiId]: [...(prev[fundiId] ?? []).slice(-99), reply],
      }));
    }, 850);
  }

  async function handleConfirmBooking(params: {
    fundi: Fundi;
    taskTitle: string;
    province: Province;
    quartier: Quartier;
    amountFc: number;
    provider: PaymentProvider;
    phone: string;
  }) {
    const matchedPkg = params.fundi.packages.find((p) => p.title === params.taskTitle);
    const verifiedAmount = matchedPkg ? matchedPkg.priceFc : params.fundi.startingPriceFc;
    const phoneCheck = validateDrcPhone(params.phone);
    if (!phoneCheck.valid) return;

    const liveWorker = cloudFundis.find((f) => f.fundiId === params.fundi.id);
    if (authUser && cloudUser && liveWorker) {
      const bookingId = await createCloudBooking({
        clientUid: authUser.uid,
        clientName: cloudUser.fullName,
        fundiId: liveWorker.fundiId,
        fundiOwnerUid: liveWorker.ownerUid,
        fundiName: liveWorker.name,
        taskTitle: matchedPkg?.title ?? params.taskTitle,
        province: params.province,
        quartier: params.quartier,
        amountFc: verifiedAmount,
        provider: params.provider,
        phone: phoneCheck.normalized,
      });
      const refreshed = await fetchBookingsForUser(authUser.uid, cloudUser.role);
      setCloudBookings(refreshed);
      setActiveBookingId(bookingId);
      navigateTo('completion');
      return;
    }

    const newBooking: Booking = {
      id: generateSecureRef('TMN-2026', 3),
      fundiId: params.fundi.id,
      taskTitle: sanitizeText(matchedPkg?.title ?? params.taskTitle, 120),
      province: params.province,
      quartier: params.quartier,
      amountFc: verifiedAmount,
      provider: params.provider,
      phone: phoneCheck.normalized,
      status: 'bloque',
      createdAt: `Aujourd’hui · ${new Date().toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      })}`,
      completedPhoto: params.fundi.works.find((w) => w.image)?.image,
      completedCaption: sanitizeText(`${matchedPkg?.title ?? params.taskTitle} terminé`, 120),
      receiptRef: generateSecureRef('RCP', 4),
    };
    setLocalBookings((prev) => [newBooking, ...prev]);
    setActiveBookingId(newBooking.id);
    navigateTo('completion');
  }

  async function handleMarkReadyForReview(bookingId: string) {
    if (authUser && cloudUser && cloudBookings?.some((b) => b.id === bookingId)) {
      if (cloudUser.role === 'fundi') {
        await workerMarkBookingDone(bookingId, 'Travail terminé');
        const refreshed = await fetchBookingsForUser(authUser.uid, cloudUser.role);
        setCloudBookings(refreshed);
      }
      return;
    }

    setLocalBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? {...b, status: 'termine_a_valider'} : b,
      ),
    );
  }

  async function handleReleasePayment(bookingId: string, rating: number, comment: string) {
    const safeRating = Math.min(5, Math.max(1, Math.round(rating)));
    const safeComment = sanitizeMultilineText(comment, 400);

    if (authUser && cloudUser && cloudBookings?.some((b) => b.id === bookingId)) {
      await clientReleaseBooking(bookingId, safeRating, safeComment);
      const refreshed = await fetchBookingsForUser(authUser.uid, cloudUser.role);
      setCloudBookings(refreshed);
      return;
    }

    const target = localBookings.find((b) => b.id === bookingId);
    if (!target || target.status !== 'termine_a_valider') return;

    setLocalBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'libere',
              rating: safeRating,
              reviewComment: safeComment,
            }
          : b,
      ),
    );

    if (safeComment) {
      const newReview: ReviewItem = {
        id: generateSecureRef('REV', 4),
        author: sanitizeText(
          `${profile.firstName} ${profile.fullName.split(' ')[1]?.[0] ?? ''}.`,
          50,
        ),
        quartier: target.quartier,
        rating: safeRating,
        comment: safeComment,
        dateLabel: 'À l’instant',
        verifiedNeighbor: true,
      };
      setReviewsByFundi((prev) => ({
        ...prev,
        [target.fundiId]: [newReview, ...(prev[target.fundiId] ?? []).slice(0, 49)],
      }));
    }
  }

  async function handleReportIssue(bookingId: string, reason: string, note: string) {
    const safeReason = sanitizeText(reason, 80);
    const safeNote = sanitizeMultilineText(note, 400);

    if (authUser && cloudUser && cloudBookings?.some((b) => b.id === bookingId)) {
      await clientReportBookingIssue(bookingId, safeReason, safeNote);
      const refreshed = await fetchBookingsForUser(authUser.uid, cloudUser.role);
      setCloudBookings(refreshed);
      return;
    }

    setLocalBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId && (b.status === 'bloque' || b.status === 'termine_a_valider')
          ? {
              ...b,
              status: 'litige',
              issueReason: safeReason,
              issueNote: safeNote,
              clientRefundAgreed: true,
            }
          : b,
      ),
    );
  }

  async function handleSubmitDisputeProof(bookingId: string, proofNote: string) {
    const cleanProof = sanitizeMultilineText(proofNote, 400);
    if (cleanProof.length < 5) {
      throw new Error('Décrivez votre preuve en au moins 5 caractères.');
    }

    if (authUser && cloudUser && cloudBookings?.some((b) => b.id === bookingId)) {
      await workerSubmitDisputeProof(bookingId, cleanProof);
      const refreshed = await fetchBookingsForUser(authUser.uid, cloudUser.role);
      setCloudBookings(refreshed);
      return;
    }

    setLocalBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId && b.status === 'litige'
          ? {...b, fundiProofNote: cleanProof, fundiRefundAgreed: false}
          : b,
      ),
    );
  }

  async function handleApproveMutualRefund(bookingId: string) {
    const cloudTarget = cloudBookings?.find((b) => b.id === bookingId);
    if (authUser && cloudUser && cloudTarget) {
      await workerApproveMutualRefund(bookingId, cloudTarget.amountFc);
      const refreshed = await fetchBookingsForUser(authUser.uid, cloudUser.role);
      setCloudBookings(refreshed);
      if (isAdmin) {
        const refundedList = await fetchRefundedBookingsForAdmin().catch(() => []);
        setAdminRefundedBookings(refundedList);
      }
      return;
    }

    setLocalBookings((prev) =>
      prev.map((b) => {
        if (b.id !== bookingId || b.status !== 'litige' || b.clientRefundAgreed === false) {
          return b;
        }
        const {platformFeeFc, refundAmountFc} = computeRefundBreakdown(b.amountFc);
        return {
          ...b,
          status: 'rembourse',
          clientRefundAgreed: true,
          fundiRefundAgreed: true,
          platformFeeFc,
          refundAmountFc,
        };
      }),
    );
  }

  async function handleAdminResolveRefund(bookingId: string) {
    if (!isAdmin) return;
    const cloudTarget = cloudBookings?.find((b) => b.id === bookingId);
    if (authUser && cloudUser && cloudTarget) {
      await adminResolveRefund(bookingId, cloudTarget.amountFc, 'Arbitrage administrateur TUMAINI');
      const [refreshed, refundedList] = await Promise.all([
        fetchBookingsForUser(authUser.uid, cloudUser.role),
        fetchRefundedBookingsForAdmin().catch(() => []),
      ]);
      setCloudBookings(refreshed);
      setAdminRefundedBookings(refundedList);
      return;
    }

    setLocalBookings((prev) =>
      prev.map((b) => {
        if (b.id !== bookingId || b.status !== 'litige') return b;
        const {platformFeeFc, refundAmountFc} = computeRefundBreakdown(b.amountFc);
        return {
          ...b,
          status: 'rembourse',
          platformFeeFc,
          refundAmountFc,
        };
      }),
    );
  }

  async function handleSignIn() {
    await signInWithGoogle();
  }

  async function handleEmailSignIn(email: string, password: string) {
    await signInWithEmailPassword(email, password);
  }

  async function handleEmailSignUp(email: string, password: string) {
    await signUpWithEmailPassword(email, password);
  }

  async function handleResetPassword(email: string) {
    await sendPasswordReset(email);
  }

  function handleUserReloaded(reloaded: FirebaseUser | null) {
    setAuthUser(reloaded);
    setAuthVersion((v) => v + 1);
    if (reloaded) {
      fetchUserDoc(reloaded.uid)
        .then(async (docProfile) => {
          setCloudUser(docProfile);
          if (docProfile) {
            const userBookings = await fetchBookingsForUser(reloaded.uid, docProfile.role);
            setCloudBookings(userBookings);
            await refreshCloudFundis(reloaded, docProfile.role);
          }
        })
        .catch(() => {
          // keep current view state
        });
    }
  }

  async function handleSignOut() {
    await signOutUser();
    setCloudUser(null);
    setCloudBookings(null);
    navigateTo('home');
  }

  async function handleCompleteOnboarding(params: {
    role: 'client' | 'fundi';
    fullName: string;
    phone: string;
    province: Province;
    quartier: Quartier;
    language: AppLanguage;
  }) {
    if (!authUser) return;
    const created = await createUserDoc({uid: authUser.uid, ...params});
    setCloudUser(created);
    const userBookings = await fetchBookingsForUser(authUser.uid, created.role);
    setCloudBookings(userBookings);
  }

  async function handleUpdateProfile(next: UserProfile) {
    if (authUser && cloudUser) {
      await updateUserDoc(authUser.uid, {
        fullName: next.fullName,
        phone: next.phone,
        province: next.province,
        quartier: next.quartier,
        language: next.language,
        favoriteFundis: cloudUser.favoriteFundis,
      });
      setCloudUser({...cloudUser, ...next});
      return;
    }
    setLocalProfile(next);
  }

  async function handleSaveWorkerCard(params: {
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
    whatsapp: string;
    publicEmail: string;
    allowPublicContact: boolean;
  }) {
    if (!authUser) return;
    const existing = cloudFundis.find((f) => f.ownerUid === authUser.uid) ?? null;
    await saveWorkerProfile({uid: authUser.uid, ...params, existing});
    await refreshCloudFundis(authUser, 'fundi');
  }

  async function handleAdminToggleVerify(fundiId: string, verified: boolean) {
    if (!isAdmin) return;
    await adminSetFundiVerified(fundiId, verified);
    await refreshCloudFundis(authUser, cloudUser?.role);
  }

  const pendingValidationCount = bookings.filter(
    (b) => b.status === 'termine_a_valider',
  ).length;
  const activeRequestsCount = bookings.filter(
    (b) => b.status === 'termine_a_valider' || b.status === 'bloque' || b.status === 'litige',
  ).length;
  const completedCount = bookings.filter((b) => b.status === 'libere').length;

  const refundedPool =
    isAdmin && adminRefundedBookings.length > 0
      ? adminRefundedBookings
      : bookings.filter((b) => b.status === 'rembourse');
  const refundedCount = refundedPool.length;
  const retainedFeesFc = refundedPool.reduce(
    (sum, b) => sum + (b.platformFeeFc ?? computeRefundBreakdown(b.amountFc).platformFeeFc),
    0,
  );

  const activeBooking =
    bookings.find((b) => b.id === activeBookingId) ?? bookings[0];

  return (
    <div className="min-h-screen bg-[#F4F7F5] text-[#10243E]">
      <SplashScreen durationMs={3000} />
      <DesktopTopBar
        currentScreen={screen}
        activeRequestsCount={pendingValidationCount}
        language={profile.language}
        onNavigate={navigateTo}
      />

      <main className="mx-auto max-w-6xl px-4 pt-5 pb-24 sm:px-6 lg:pt-7 lg:pb-12">
        {screen === 'home' && (
          <HomeScreen
            fundis={allFundis}
            profile={profile}
            pendingValidationCount={pendingValidationCount}
            onChangeLocation={(province, quartier) => {
              const nextCity = getProvinceInfo(province).capital;
              if (authUser && cloudUser) {
                void handleUpdateProfile({...profile, province, city: nextCity, quartier});
              } else {
                setLocalProfile((prev) => ({...prev, province, city: nextCity, quartier}));
              }
            }}
            onChangeLanguage={(language) => {
              if (authUser && cloudUser) {
                void handleUpdateProfile({...profile, language});
              } else {
                setLocalProfile((prev) => ({...prev, language}));
              }
            }}
            onOpenSearch={handleOpenSearch}
            onOpenVoice={() => navigateTo('voice')}
            onSelectFundi={handleSelectFundi}
            onBookFundi={(fundi) => handleBookFundi(fundi)}
            onOpenRequests={() => navigateTo('requests')}
          />
        )}

        {screen === 'voice' && (
          <VoiceSearchScreen
            defaultProvince={profile.province}
            defaultQuartier={profile.quartier}
            defaultLanguage={profile.language}
            onBack={() => navigateTo(previousScreen === 'voice' ? 'home' : previousScreen)}
            onApplySearch={handleVoiceSearchApplied}
          />
        )}

        {screen === 'list' && (
          <FundiListScreen
            fundis={allFundis}
            language={profile.language}
            selectedProvince={profile.province}
            selectedQuartier={profile.quartier}
            initialProvinceFilter={listProvinceFilter}
            initialService={listServiceFilter}
            initialQuery={listQuery}
            onBack={() => navigateTo('home')}
            onOpenVoice={() => navigateTo('voice')}
            onSelectFundi={handleSelectFundi}
          />
        )}

        {screen === 'profile' && (
          <FundiProfileScreen
            fundi={selectedFundi}
            isFavorite={favorites.includes(selectedFundi.id)}
            extraReviews={reviewsByFundi[selectedFundi.id] ?? []}
            messages={messagesByFundi[selectedFundi.id] ?? []}
            onToggleFavorite={(id) => void handleToggleFavorite(id)}
            onSendMessage={handleSendMessage}
            onBack={() => navigateTo('list')}
            onBook={handleBookFundi}
          />
        )}

        {screen === 'payment' && (
          <PaymentScreen
            fundi={selectedFundi}
            language={profile.language}
            initialPackage={selectedPackage}
            defaultProvince={profile.province}
            defaultQuartier={profile.quartier}
            defaultPhone={profile.phone}
            onBack={() => navigateTo('profile')}
            onConfirmBooking={(p) => void handleConfirmBooking(p)}
          />
        )}

        {screen === 'completion' && activeBooking && (
          <WorkCompletionScreen
            fundis={allFundis}
            language={profile.language}
            booking={activeBooking}
            viewerRole={cloudUser?.role ?? 'client'}
            isAdmin={isAdmin}
            isCloudBooking={Boolean(
              authUser && cloudUser && cloudBookings?.some((b) => b.id === activeBooking.id),
            )}
            onBack={() => navigateTo('requests')}
            onMarkReadyForReview={(id) => void handleMarkReadyForReview(id)}
            onReleasePayment={(id, r, c) => void handleReleasePayment(id, r, c)}
            onReportIssue={(id, r, n) => void handleReportIssue(id, r, n)}
            onSubmitProof={(id, proof) => handleSubmitDisputeProof(id, proof)}
            onApproveRefund={(id) => handleApproveMutualRefund(id)}
            onAdminResolveRefund={(id) => handleAdminResolveRefund(id)}
            onNewService={() => navigateTo('home')}
          />
        )}

        {screen === 'requests' && (
          <RequestsScreen
            fundis={allFundis}
            language={profile.language}
            bookings={bookings}
            onOpenBooking={(booking) => {
              setActiveBookingId(booking.id);
              navigateTo('completion');
            }}
            onNewRequest={() => navigateTo('list')}
          />
        )}

        {screen === 'account' && (
          <AccountScreen
            allFundis={allFundis}
            profile={profile}
            authUser={authUser}
            cloudUser={cloudUser}
            cloudFundis={cloudFundis}
            isAdmin={isAdmin}
            authLoading={!authReady}
            favoriteIds={favorites}
            completedCount={completedCount}
            retainedFeesFc={retainedFeesFc}
            refundedCount={refundedCount}
            onSignIn={handleSignIn}
            onEmailSignIn={handleEmailSignIn}
            onEmailSignUp={handleEmailSignUp}
            onResetPassword={handleResetPassword}
            onUserReloaded={handleUserReloaded}
            onSignOut={handleSignOut}
            onCompleteOnboarding={handleCompleteOnboarding}
            onUpdateProfile={handleUpdateProfile}
            onSaveWorkerCard={handleSaveWorkerCard}
            onAdminToggleVerify={handleAdminToggleVerify}
            onSelectFundi={handleSelectFundi}
          />
        )}
      </main>

      <MobileBottomNav
        currentScreen={screen}
        activeRequestsCount={activeRequestsCount}
        language={profile.language}
        onNavigate={navigateTo}
      />
      <OfflineIndicator />
      <HelpAssistant
        language={profile.language}
        onNavigate={navigateTo}
        liftOnMobile={screen === 'profile'}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <TumainiApp />
    </ErrorBoundary>
  );
}
