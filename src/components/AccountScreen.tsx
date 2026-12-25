import {useEffect, useState} from 'react';
import {
  BadgeCheck,
  Briefcase,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Heart,
  LogOut,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import type {User as FirebaseUser} from 'firebase/auth';
import {DRC_PROVINCES, getProvinceInfo} from '../data/drcProvinces';
import {
  SERVICES,
  formatDistance,
  formatFc,
  formatRating,
} from '../data/tumainiData';
import {DRC_LANGUAGES} from '../i18n/translations';
import {
  fetchFundiContactDetails,
  type CloudFundiDoc,
  type CloudUserDoc,
} from '../lib/firebase';
import {isValidEmail, sanitizeText, validateDrcPhone} from '../utils/validation';
import type {
  AppLanguage,
  Fundi,
  Province,
  Quartier,
  ServiceId,
  UserProfile,
} from '../types/tumaini';
import {FundiAvatar} from './BrandMark';
import {AuthLoginCard, PasswordSecurityCard} from './PasswordSecuritySection';
import {PWAInstallButton} from './PWAInstallButton';

interface AccountScreenProps {
  allFundis: Fundi[];
  profile: UserProfile;
  authUser: FirebaseUser | null;
  cloudUser: CloudUserDoc | null;
  cloudFundis: CloudFundiDoc[];
  isAdmin: boolean;
  authLoading: boolean;
  favoriteIds: string[];
  completedCount: number;
  retainedFeesFc?: number;
  refundedCount?: number;
  onSignIn: () => Promise<void>;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onEmailSignUp: (email: string, password: string) => Promise<void>;
  onResetPassword: (email: string) => Promise<void>;
  onUserReloaded: (user: FirebaseUser | null) => void;
  onSignOut: () => Promise<void>;
  onCompleteOnboarding: (params: {
    role: 'client' | 'fundi';
    fullName: string;
    phone: string;
    province: Province;
    quartier: Quartier;
    language: AppLanguage;
  }) => Promise<void>;
  onUpdateProfile: (next: UserProfile) => Promise<void> | void;
  onSaveWorkerCard: (params: {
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
  }) => Promise<void>;
  onAdminToggleVerify: (fundiId: string, verified: boolean) => Promise<void>;
  onSelectFundi: (fundi: Fundi) => void;
}

export function AccountScreen({
  allFundis,
  profile,
  authUser,
  cloudUser,
  cloudFundis,
  isAdmin,
  authLoading,
  favoriteIds,
  completedCount,
  retainedFeesFc = 0,
  refundedCount = 0,
  onSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onResetPassword,
  onUserReloaded,
  onSignOut,
  onCompleteOnboarding,
  onUpdateProfile,
  onSaveWorkerCard,
  onAdminToggleVerify,
  onSelectFundi,
}: AccountScreenProps) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [phone, setPhone] = useState(profile.phone);
  const [province, setProvince] = useState<Province>(profile.province);
  const [quartier, setQuartier] = useState<Quartier>(profile.quartier);
  const [language, setLanguage] = useState<AppLanguage>(profile.language);
  const [roleChoice, setRoleChoice] = useState<'client' | 'fundi'>('client');
  const [busy, setBusy] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Worker profile editor state
  const myWorkerCard = authUser
    ? cloudFundis.find((f) => f.ownerUid === authUser.uid) ?? null
    : null;
  const [wSpecialty, setWSpecialty] = useState(myWorkerCard?.specialty ?? 'Électricien');
  const [wService, setWService] = useState<ServiceId>(myWorkerCard?.serviceId ?? 'electricite');
  const [wProvince, setWProvince] = useState<Province>(myWorkerCard?.province ?? profile.province);
  const [wQuartier, setWQuartier] = useState<Quartier>(myWorkerCard?.quartier ?? profile.quartier);
  const [wYears, setWYears] = useState(String(myWorkerCard?.yearsExp ?? 3));
  const [wPrice, setWPrice] = useState(String(myWorkerCard?.startingPriceFc ?? 10000));
  const [wAvailability, setWAvailability] = useState<'now' | '30min'>(
    myWorkerCard?.availability ?? 'now',
  );
  const [wBio, setWBio] = useState(
    myWorkerCard?.bio ?? 'Intervention rapide et travail soigné.',
  );
  const [wWhatsapp, setWWhatsapp] = useState(profile.phone);
  const [wPublicEmail, setWPublicEmail] = useState(authUser?.email ?? '');
  const [wAllowPublicContact, setWAllowPublicContact] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [workerSaved, setWorkerSaved] = useState(false);

  const provinceInfo = getProvinceInfo(province);
  const workerProvinceInfo = getProvinceInfo(wProvince);

  useEffect(() => {
    setFullName(profile.fullName);
    setPhone(profile.phone);
    setProvince(profile.province);
    setQuartier(profile.quartier);
    setLanguage(profile.language);
  }, [profile]);

  useEffect(() => {
    if (myWorkerCard) {
      setWSpecialty(myWorkerCard.specialty);
      setWService(myWorkerCard.serviceId);
      setWProvince(myWorkerCard.province);
      setWQuartier(myWorkerCard.quartier);
      setWYears(String(myWorkerCard.yearsExp));
      setWPrice(String(myWorkerCard.startingPriceFc));
      setWAvailability(myWorkerCard.availability);
      setWBio(myWorkerCard.bio);
    }
  }, [myWorkerCard]);

  useEffect(() => {
    if (!authUser || cloudUser?.role !== 'fundi') return;
    let active = true;
    fetchFundiContactDetails(authUser.uid).then((details) => {
      if (!active || !details) return;
      setWWhatsapp(details.whatsapp || details.phone);
      setWPublicEmail(details.publicEmail);
      setWAllowPublicContact(details.allowPublicContact);
    });
    return () => {
      active = false;
    };
  }, [authUser, cloudUser?.role]);

  const favoriteFundis = allFundis.filter((f) => favoriteIds.includes(f.id));

  async function handleSignInClick() {
    setErrorMsg(null);
    setBusy(true);
    try {
      await onSignIn();
    } catch {
      setErrorMsg('Connexion interrompue. Veuillez réessayer.');
    } finally {
      setBusy(false);
    }
  }

  async function handleOnboardingSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanFull = sanitizeText(fullName || authUser?.displayName || '', 80);
    if (!cleanFull) {
      setErrorMsg('Veuillez indiquer votre nom complet.');
      return;
    }
    const check = validateDrcPhone(phone);
    if (!check.valid) {
      setErrorMsg('Entrez un numéro Mobile Money RDC valide (+243 8XX / 9XX...).');
      return;
    }
    const cleanQuartier = sanitizeText(quartier, 60) || provinceInfo.communes[0] || 'Centre-Ville';
    setErrorMsg(null);
    setBusy(true);
    try {
      await onCompleteOnboarding({
        role: roleChoice,
        fullName: cleanFull,
        phone: check.normalized,
        province,
        quartier: cleanQuartier,
        language,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur lors de la création du compte.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const cleanFull = sanitizeText(fullName, 80);
    if (!cleanFull) {
      setErrorMsg('Veuillez saisir votre nom complet.');
      return;
    }
    const phoneCheck = validateDrcPhone(phone);
    if (!phoneCheck.valid) {
      setErrorMsg('Entrez un numéro Mobile Money RDC valide (+243 8XX / 9XX...).');
      return;
    }
    const cleanQuartier = sanitizeText(quartier, 60) || provinceInfo.communes[0] || 'Centre-Ville';
    setErrorMsg(null);
    setBusy(true);
    try {
      const first = cleanFull.split(/\s+/)[0] || 'Amina';
      await onUpdateProfile({
        ...profile,
        firstName: first,
        fullName: cleanFull,
        phone: phoneCheck.normalized,
        province,
        city: provinceInfo.capital,
        quartier: cleanQuartier,
        language,
      });
      setPhone(phoneCheck.normalized);
      setQuartier(cleanQuartier);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2400);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Impossible d’enregistrer le profil.');
    } finally {
      setBusy(false);
    }
  }

  async function handleWorkerSubmit(e: React.FormEvent) {
    e.preventDefault();
    const phoneCheck = validateDrcPhone(phone);
    if (!phoneCheck.valid) {
      setErrorMsg('Vérifiez votre numéro Mobile Money RDC dans « Mes informations ».');
      return;
    }
    const rawWa = wWhatsapp.trim();
    let normalizedWa = '';
    if (rawWa) {
      const waCheck = validateDrcPhone(rawWa);
      if (!waCheck.valid) {
        setErrorMsg('Entrez un numéro WhatsApp RDC valide (+243 8XX / 9XX...).');
        return;
      }
      normalizedWa = waCheck.normalized;
    }
    const cleanEmail = wPublicEmail.trim().toLowerCase();
    if (cleanEmail && !isValidEmail(cleanEmail)) {
      setErrorMsg('Entrez une adresse e-mail de contact publique valide.');
      return;
    }
    const cleanWQuartier =
      sanitizeText(wQuartier, 60) || workerProvinceInfo.communes[0] || 'Centre-Ville';
    setErrorMsg(null);
    setBusy(true);
    try {
      await onSaveWorkerCard({
        name: sanitizeText(fullName, 80) || profile.fullName,
        specialty: sanitizeText(wSpecialty, 60) || 'Artisan',
        serviceId: wService,
        province: wProvince,
        quartier: cleanWQuartier,
        yearsExp: Number(wYears) || 1,
        availability: wAvailability,
        startingPriceFc: Number(wPrice) || 5000,
        bio: wBio,
        phone: phoneCheck.normalized,
        whatsapp: normalizedWa,
        publicEmail: cleanEmail,
        allowPublicContact: wAllowPublicContact,
      });
      setWorkerSaved(true);
      window.setTimeout(() => setWorkerSaved(false), 2500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.');
    } finally {
      setBusy(false);
    }
  }

  function handleCopyOwnProfileLink() {
    if (!authUser) return;
    const url = `${window.location.origin}/?fundi=${encodeURIComponent(authUser.uid)}`;
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(url);
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2400);
  }

  // Signed-in but needs onboarding (choose Client vs Fundi)
  if (authUser && !cloudUser && !authLoading) {
    return (
      <div className="animate-screen-in mx-auto max-w-lg space-y-5 pb-10">
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <ShieldCheck size={28} className="shrink-0 text-[#0B7A3E]" />
            <div>
              <h1 className="font-display text-xl font-extrabold text-[#10243E]">
                Finaliser votre compte
              </h1>
              <p className="text-xs text-slate-600">{authUser.email}</p>
            </div>
          </div>

          <form onSubmit={handleOnboardingSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setRoleChoice('client')}
                className={`flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-2xl border p-3 text-sm font-bold transition ${
                  roleChoice === 'client'
                    ? 'border-[#0B7A3E] bg-[#EEF9F3] text-[#0B7A3E]'
                    : 'border-slate-200 bg-white text-[#10243E]'
                }`}
              >
                <User size={20} />
                Client
              </button>
              <button
                type="button"
                onClick={() => setRoleChoice('fundi')}
                className={`flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-2xl border p-3 text-sm font-bold transition ${
                  roleChoice === 'fundi'
                    ? 'border-[#0B7A3E] bg-[#EEF9F3] text-[#0B7A3E]'
                    : 'border-slate-200 bg-white text-[#10243E]'
                }`}
              >
                <Briefcase size={20} />
                Travailleur (Fundi)
              </button>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="onb-name" className="text-xs font-bold text-slate-600">
                Nom complet
              </label>
              <input
                id="onb-name"
                type="text"
                maxLength={80}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={authUser.displayName ?? 'Ex. Amina Mwamba'}
                className="min-h-[48px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-4 text-sm font-semibold text-[#10243E]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="onb-phone" className="text-xs font-bold text-slate-600">
                Numéro Mobile Money (+243)
              </label>
              <input
                id="onb-phone"
                type="tel"
                maxLength={20}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+243 812 345 678"
                className="min-h-[48px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-4 text-sm font-semibold text-[#10243E] tabular-nums"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="onb-province" className="text-xs font-bold text-slate-600">
                  Province (26 RDC)
                </label>
                <select
                  id="onb-province"
                  value={province}
                  onChange={(e) => {
                    const nextProv = e.target.value as Province;
                    setProvince(nextProv);
                    setQuartier(getProvinceInfo(nextProv).communes[0] ?? 'Centre-Ville');
                  }}
                  className="min-h-[48px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-3.5 text-sm font-semibold text-[#10243E]"
                >
                  {DRC_PROVINCES.map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="onb-quartier" className="text-xs font-bold text-slate-600">
                  Territoire / Commune / Quartier
                </label>
                <input
                  id="onb-quartier"
                  list="onb-quartiers-list"
                  type="text"
                  maxLength={60}
                  value={quartier}
                  onChange={(e) => setQuartier(e.target.value)}
                  className="min-h-[48px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-3.5 text-sm font-semibold text-[#10243E]"
                />
                <datalist id="onb-quartiers-list">
                  {provinceInfo.communes.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-slate-600">
                Langue préférée (officielle & nationales)
              </span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {DRC_LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setLanguage(l.code)}
                    className={`min-h-[42px] rounded-xl px-2 text-xs font-bold transition ${
                      language === l.code
                        ? 'bg-[#0B7A3E] text-white'
                        : 'bg-[#F4F7F5] text-[#10243E]'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            {errorMsg && (
              <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm font-semibold text-rose-700">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-[#0B7A3E] text-sm font-extrabold text-white shadow-sm transition hover:bg-[#096432] disabled:opacity-60"
            >
              {busy ? 'Création du compte...' : 'Activer mon compte sécurisé'}
            </button>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="animate-screen-in mx-auto max-w-3xl space-y-5 pb-10">
      {/* Header identity card */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-br from-[#0B7A3E] to-[#16B364] p-6 text-white shadow-md">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 font-display text-2xl font-extrabold text-white backdrop-blur-xs">
            {profile.firstName.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold">{profile.fullName}</h1>
            <p className="text-sm text-white/90">
              {cloudUser
                ? `${cloudUser.role === 'fundi' ? 'Compte Travailleur' : 'Compte Client'} · ${profile.province} · ${profile.quartier}`
                : `${profile.province} · ${profile.quartier}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-left sm:text-right">
            <p className="font-display text-2xl font-extrabold tabular-nums">
              {completedCount}
            </p>
            <p className="text-xs text-white/85">Travaux validés</p>
          </div>
          {authUser && (
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-white/20 px-3.5 text-xs font-bold text-white transition hover:bg-white/30"
            >
              <LogOut size={15} />
              Déconnexion
            </button>
          )}
        </div>
      </section>

      {/* Sign-in / Register with Email + Password or Google */}
      {!authUser && (
        <AuthLoginCard
          busy={busy}
          authLoading={authLoading}
          onGoogleSignIn={handleSignInClick}
          onEmailSignIn={onEmailSignIn}
          onEmailSignUp={onEmailSignUp}
          onResetPassword={onResetPassword}
        />
      )}

      {/* Password management & email verification when signed in */}
      {authUser && (
        <PasswordSecurityCard
          authUser={authUser}
          onUserReloaded={onUserReloaded}
        />
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Editable Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-7"
        >
          <h2 className="font-display text-base font-extrabold text-[#10243E]">
            Mes informations
          </h2>

          <div className="space-y-1.5">
            <label htmlFor="prof-name" className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
              <User size={14} /> Nom complet
            </label>
            <input
              id="prof-name"
              type="text"
              maxLength={80}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="min-h-[48px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-4 text-sm font-semibold text-[#10243E] focus:border-[#0B7A3E] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-phone" className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
              <Phone size={14} /> Numéro Mobile Money privé (+243)
            </label>
            <input
              id="prof-phone"
              type="tel"
              maxLength={20}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="min-h-[48px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-4 text-sm font-semibold text-[#10243E] tabular-nums focus:border-[#0B7A3E] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="prof-province" className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                <MapPin size={14} /> Province (26 RDC)
              </label>
              <select
                id="prof-province"
                value={province}
                onChange={(e) => {
                  const nextProv = e.target.value as Province;
                  setProvince(nextProv);
                  setQuartier(getProvinceInfo(nextProv).communes[0] ?? 'Centre-Ville');
                }}
                className="min-h-[48px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-3.5 text-sm font-semibold text-[#10243E] focus:border-[#0B7A3E] focus:bg-white focus:outline-none"
              >
                {DRC_PROVINCES.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name} ({p.capital})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prof-quartier" className="text-xs font-bold text-slate-600">
                Territoire / Commune / Quartier
              </label>
              <input
                id="prof-quartier"
                list="prof-quartiers-list"
                type="text"
                maxLength={60}
                value={quartier}
                onChange={(e) => setQuartier(e.target.value)}
                className="min-h-[48px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-3.5 text-sm font-semibold text-[#10243E] focus:border-[#0B7A3E] focus:bg-white focus:outline-none"
              />
              <datalist id="prof-quartiers-list">
                {provinceInfo.communes.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
              <Globe size={14} /> Langue préférée (Français officiel + 4 langues nationales)
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {DRC_LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLanguage(l.code)}
                  className={`flex min-h-[48px] flex-col items-center justify-center rounded-2xl px-2 text-xs font-bold transition ${
                    language === l.code
                      ? 'bg-[#0B7A3E] text-white'
                      : 'bg-[#F4F7F5] text-[#10243E] hover:bg-[#E8F6EE]'
                  }`}
                >
                  <span>{l.label}</span>
                  <span
                    className={`text-[10px] font-medium ${
                      language === l.code ? 'text-white/85' : 'text-slate-500'
                    }`}
                  >
                    {l.roleLabel}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {errorMsg && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm font-semibold text-rose-700">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[#10243E] text-sm font-extrabold text-white transition hover:bg-[#193458] active:scale-[0.98] disabled:opacity-60"
          >
            {savedNotice ? (
              <>
                <Check size={18} className="text-[#16B364]" />
                Modifications enregistrées
              </>
            ) : (
              'Enregistrer'
            )}
          </button>
        </form>

        {/* Favorites & Security Guarantee */}
        <div className="space-y-4 lg:col-span-5">
          <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-[#10243E]">
              <Heart size={17} className="fill-rose-500 text-rose-500" />
              Mes fundis favoris
            </h2>

            {favoriteFundis.length === 0 ? (
              <p className="mt-2.5 text-sm text-slate-600">
                Touchez le cœur sur le profil d’un fundi pour le retrouver rapidement ici.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {favoriteFundis.map((fundi) => (
                  <button
                    key={fundi.id}
                    type="button"
                    onClick={() => onSelectFundi(fundi)}
                    className="flex w-full items-center gap-3 rounded-2xl bg-[#F4F7F5] p-2.5 text-left transition hover:bg-[#E8F6EE]"
                  >
                    <FundiAvatar fundi={fundi} sizeClass="h-11 w-11" roundedClass="rounded-xl" />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1 truncate font-display text-sm font-bold text-[#10243E]">
                        {fundi.name}
                        {fundi.verifiedId && (
                          <BadgeCheck size={14} className="shrink-0 text-[#16B364]" />
                        )}
                      </p>
                      <p className="text-xs text-slate-600 tabular-nums">
                        {fundi.specialty} · {fundi.province} · {formatDistance(fundi.distanceKm)} ·{' '}
                        {formatRating(fundi.rating)} ★
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-[#0B7A3E]/20 bg-[#EEF9F3] p-5">
            <div className="flex items-center gap-2 text-[#0B7A3E]">
              <ShieldCheck size={22} />
              <h2 className="font-display text-sm font-extrabold">
                Sécurité du compte
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              Votre numéro privé et vos réservations sont strictement isolés : seuls vous et l’interlocuteur concerné y avez accès, et personne ne peut modifier votre rôle, vos tarifs ou vos avis.
            </p>
          </section>

          <PWAInstallButton variant="card" />
        </div>
      </div>

      {/* Worker Public Showcase Editor (Fundi accounts) */}
      {cloudUser?.role === 'fundi' && (
        <form
          onSubmit={handleWorkerSubmit}
          className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-extrabold text-[#10243E]">
                Ma fiche publique de travailleur (Fundi)
              </h2>
              <p className="text-xs text-slate-500">
                Votre téléphone reste caché aux visiteurs non connectés.
              </p>
            </div>
            <span
              className={`text-xs font-bold ${
                myWorkerCard?.verifiedId ? 'text-[#0B7A3E]' : 'text-amber-700'
              }`}
            >
              {myWorkerCard?.verifiedId ? 'Compte vérifié' : 'En attente de vérification'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="w-service" className="text-xs font-bold text-slate-600">
                Catégorie
              </label>
              <select
                id="w-service"
                value={wService}
                onChange={(e) => setWService(e.target.value as ServiceId)}
                className="min-h-[46px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-3.5 text-sm font-semibold text-[#10243E]"
              >
                {SERVICES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="w-spec" className="text-xs font-bold text-slate-600">
                Métier affiché
              </label>
              <input
                id="w-spec"
                type="text"
                maxLength={60}
                value={wSpecialty}
                onChange={(e) => setWSpecialty(e.target.value)}
                className="min-h-[46px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-3.5 text-sm font-semibold text-[#10243E]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="w-province" className="text-xs font-bold text-slate-600">
                Province d’activité
              </label>
              <select
                id="w-province"
                value={wProvince}
                onChange={(e) => {
                  const nextProv = e.target.value as Province;
                  setWProvince(nextProv);
                  setWQuartier(getProvinceInfo(nextProv).communes[0] ?? 'Centre-Ville');
                }}
                className="min-h-[46px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-3.5 text-sm font-semibold text-[#10243E]"
              >
                {DRC_PROVINCES.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="w-quartier" className="text-xs font-bold text-slate-600">
                Territoire / Commune / Quartier
              </label>
              <input
                id="w-quartier"
                list="w-quartiers-list"
                type="text"
                maxLength={60}
                value={wQuartier}
                onChange={(e) => setWQuartier(e.target.value)}
                className="min-h-[46px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-3.5 text-sm font-semibold text-[#10243E]"
              />
              <datalist id="w-quartiers-list">
                {workerProvinceInfo.communes.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div className="space-y-1">
              <label htmlFor="w-price" className="text-xs font-bold text-slate-600">
                Tarif de départ (FC)
              </label>
              <input
                id="w-price"
                type="number"
                min={1000}
                max={5000000}
                value={wPrice}
                onChange={(e) => setWPrice(e.target.value)}
                className="min-h-[46px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-3.5 text-sm font-semibold text-[#10243E] tabular-nums"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="w-years" className="text-xs font-bold text-slate-600">
                Années d’expérience
              </label>
              <input
                id="w-years"
                type="number"
                min={0}
                max={60}
                value={wYears}
                onChange={(e) => setWYears(e.target.value)}
                className="min-h-[46px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-3.5 text-sm font-semibold text-[#10243E] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setWAvailability('now')}
              className={`min-h-[44px] rounded-2xl text-sm font-bold ${
                wAvailability === 'now'
                  ? 'bg-[#0B7A3E] text-white'
                  : 'bg-[#F4F7F5] text-[#10243E]'
              }`}
            >
              Disponible maintenant
            </button>
            <button
              type="button"
              onClick={() => setWAvailability('30min')}
              className={`min-h-[44px] rounded-2xl text-sm font-bold ${
                wAvailability === '30min'
                  ? 'bg-[#EA580C] text-white'
                  : 'bg-[#F4F7F5] text-[#10243E]'
              }`}
            >
              Dans 30 min
            </button>
          </div>

          <div className="space-y-1">
            <label htmlFor="w-bio" className="text-xs font-bold text-slate-600">
              Présentation courte
            </label>
            <textarea
              id="w-bio"
              rows={2}
              maxLength={400}
              value={wBio}
              onChange={(e) => setWBio(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-4 py-2.5 text-sm text-[#10243E]"
            />
          </div>

          {/* Public read-only contact coordinates */}
          <div className="space-y-3 rounded-2xl border border-[#0B7A3E]/20 bg-[#EEF9F3]/60 p-4">
            <div>
              <h3 className="font-display text-sm font-extrabold text-[#10243E]">
                Coordonnées de contact (lecture seule pour les clients)
              </h3>
              <p className="text-xs text-slate-600">
                Les clients peuvent consulter votre fiche et vous contacter avec ces coordonnées sans rien pouvoir modifier sur votre compte.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label htmlFor="w-whatsapp" className="text-xs font-bold text-slate-600">
                  Numéro WhatsApp (+243, optionnel)
                </label>
                <input
                  id="w-whatsapp"
                  type="tel"
                  maxLength={20}
                  value={wWhatsapp}
                  onChange={(e) => setWWhatsapp(e.target.value)}
                  placeholder="+243 812 345 678"
                  className="min-h-[44px] w-full rounded-2xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-[#10243E] tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="w-public-email" className="text-xs font-bold text-slate-600">
                  E-mail professionnel (optionnel)
                </label>
                <input
                  id="w-public-email"
                  type="email"
                  maxLength={120}
                  value={wPublicEmail}
                  onChange={(e) => setWPublicEmail(e.target.value)}
                  placeholder="contact@exemple.com"
                  className="min-h-[44px] w-full rounded-2xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-[#10243E]"
                />
              </div>
            </div>
            <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-[#10243E]">
              <input
                type="checkbox"
                checked={wAllowPublicContact}
                onChange={(e) => setWAllowPublicContact(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#0B7A3E] focus:ring-[#0B7A3E]"
              />
              Autoriser les visiteurs à voir mes coordonnées publiques pour me contacter
            </label>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0B7A3E] text-sm font-extrabold text-white transition hover:bg-[#096432] disabled:opacity-60"
          >
            {workerSaved ? (
              <>
                <Check size={18} />
                Fiche publiée en sécurité
              </>
            ) : myWorkerCard ? (
              'Mettre à jour ma fiche Fundi'
            ) : (
              'Publier ma fiche Fundi'
            )}
          </button>

          {myWorkerCard && authUser && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  const ownFundi = allFundis.find((f) => f.id === myWorkerCard.fundiId);
                  if (ownFundi) onSelectFundi(ownFundi);
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-[#0B7A3E]/25 bg-white px-4 text-xs font-bold text-[#0B7A3E] transition hover:bg-[#EEF9F3]"
              >
                <ExternalLink size={15} />
                Voir ma fiche publique (lecture seule)
              </button>
              <button
                type="button"
                onClick={handleCopyOwnProfileLink}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-[#F4F7F5] px-4 text-xs font-bold text-[#10243E] transition hover:bg-slate-200/70"
              >
                {copiedLink ? <Check size={15} className="text-[#0B7A3E]" /> : <Copy size={15} />}
                {copiedLink ? 'Lien public copié' : 'Copier le lien de ma fiche'}
              </button>
            </div>
          )}
        </form>
      )}

      {/* Admin Retained Fees & Verification Panel */}
      {isAdmin && (
        <section className="space-y-4 rounded-3xl border border-[#10243E]/15 bg-white p-5 shadow-xs">
          <div className="rounded-2xl border border-[#FFB800]/45 bg-[#FFF8E1] p-4">
            <p className="text-xs font-bold text-amber-900">
              Frais TUMAINI retenus (1 % sur remboursements)
            </p>
            <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-display text-2xl font-extrabold text-[#10243E] tabular-nums">
                {formatFc(retainedFeesFc)}
              </p>
              <span className="text-xs font-semibold text-amber-900 tabular-nums">
                {refundedCount} remboursement{refundedCount > 1 ? 's' : ''} clôturé{refundedCount > 1 ? 's' : ''}
              </span>
            </div>
          </div>

          {cloudFundis.length > 0 && (
            <>
              <h2 className="font-display text-base font-extrabold text-[#10243E]">
                Vérification des travailleurs (Admin)
              </h2>
              <div className="divide-y divide-slate-100">
                {cloudFundis.map((worker) => (
                  <div
                    key={worker.fundiId}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="font-display text-sm font-bold text-[#10243E]">
                        {worker.name} · {worker.specialty}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {worker.province} · {worker.quartier} · Dès {formatFc(worker.startingPriceFc)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void onAdminToggleVerify(worker.fundiId, !worker.verifiedId)}
                      className={`min-h-[38px] rounded-xl px-4 text-xs font-bold transition ${
                        worker.verifiedId
                          ? 'bg-slate-100 text-[#10243E] hover:bg-rose-50 hover:text-rose-700'
                          : 'bg-[#0B7A3E] text-white hover:bg-[#096432]'
                      }`}
                    >
                      {worker.verifiedId ? 'Retirer le badge' : 'Vérifier le profil'}
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
