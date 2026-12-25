import {useEffect, useState} from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  Check,
  Heart,
  IdCard,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  Send,
  Share2,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import {formatDistance, formatFc, formatRating} from '../data/tumainiData';
import {fetchFundiContactDetails, type CloudFundiContactDoc} from '../lib/firebase';
import {
  buildSafeMailtoHref,
  buildSafeTelHref,
  buildSafeWhatsAppHref,
  maskPhoneNumber,
} from '../utils/validation';
import type {
  ChatMessage,
  Fundi,
  ReviewItem,
  ServicePackage,
} from '../types/tumaini';
import {FundiAvatar} from './BrandMark';

interface FundiProfileScreenProps {
  fundi: Fundi;
  isFavorite: boolean;
  extraReviews: ReviewItem[];
  messages: ChatMessage[];
  onToggleFavorite: (fundiId: string) => void;
  onSendMessage: (fundiId: string, text: string) => void;
  onBack: () => void;
  onBook: (fundi: Fundi, selectedPackage?: ServicePackage) => void;
}

type ProfileTab = 'about' | 'reviews' | 'works';

export function FundiProfileScreen({
  fundi,
  isFavorite,
  extraReviews,
  messages,
  onToggleFavorite,
  onSendMessage,
  onBack,
  onBook,
}: FundiProfileScreenProps) {
  const [activeTab, setActiveTab] = useState<ProfileTab>('reviews');
  const [selectedPkgId, setSelectedPkgId] = useState<string>(fundi.packages[0]?.id ?? '');
  const [showContactSheet, setShowContactSheet] = useState(false);
  const [revealPhone, setRevealPhone] = useState(false);
  const [showChatSheet, setShowChatSheet] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [sharedNotice, setSharedNotice] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [liveContact, setLiveContact] = useState<CloudFundiContactDoc | null>(null);
  const [loadingContact, setLoadingContact] = useState(false);

  useEffect(() => {
    setLiveContact(null);
    setRevealPhone(false);
    if (!fundi.isCloudProfile) return;
    let active = true;
    setLoadingContact(true);
    fetchFundiContactDetails(fundi.id)
      .then((details) => {
        if (active) setLiveContact(details);
      })
      .finally(() => {
        if (active) setLoadingContact(false);
      });
    return () => {
      active = false;
    };
  }, [fundi.id, fundi.isCloudProfile]);

  const effectivePhone = liveContact?.phone || (!fundi.isCloudProfile ? fundi.phone : '');
  const effectiveWhatsapp =
    liveContact?.whatsapp || fundi.whatsapp || effectivePhone;
  const effectiveEmail = liveContact?.publicEmail || fundi.publicEmail || '';
  const contactBlocked =
    Boolean(fundi.isCloudProfile) && !loadingContact && !liveContact;

  const safeTelHref = effectivePhone ? buildSafeTelHref(effectivePhone) : null;
  const safeWhatsAppHref = effectiveWhatsapp
    ? buildSafeWhatsAppHref(
        effectiveWhatsapp,
        `Bonjour ${fundi.name}, je vous contacte depuis TUMAINI (${fundi.province}).`,
      )
    : null;
  const safeMailtoHref = effectiveEmail ? buildSafeMailtoHref(effectiveEmail) : null;

  const allReviews = [...extraReviews, ...fundi.reviews];
  const selectedPkg = fundi.packages.find((p) => p.id === selectedPkgId) ?? fundi.packages[0];

  function handleShare() {
    const shareUrl = `${window.location.origin}/?fundi=${encodeURIComponent(fundi.id)}`;
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(shareUrl);
    }
    setSharedNotice(true);
    window.setTimeout(() => setSharedNotice(false), 2400);
  }

  function handleCopyPhone() {
    if (effectivePhone && navigator.clipboard) {
      void navigator.clipboard.writeText(effectivePhone);
    }
    setCopiedPhone(true);
    window.setTimeout(() => setCopiedPhone(false), 2000);
  }

  function handleChatSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = chatInput.trim();
    if (!clean) return;
    onSendMessage(fundi.id, clean);
    setChatInput('');
  }

  return (
    <div className="animate-screen-in space-y-5 pb-24 lg:pb-12">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Left column: Hero cover + identity + actions */}
        <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs lg:sticky lg:top-20 lg:col-span-5">
          {/* Cover Banner */}
          <div className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-[#0B7A3E] via-[#0F8A47] to-[#10243E]">
            {fundi.coverPhoto && (
              <>
                <img
                  src={fundi.coverPhoto}
                  alt={`Atelier de ${fundi.name}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-black/25" />
              </>
            )}

            <div className="absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onBack}
                aria-label="Retour"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#10243E] shadow-md transition hover:bg-white active:scale-95"
              >
                <ArrowLeft size={19} />
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Partager ce profil"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#10243E] shadow-md transition hover:bg-white active:scale-95"
                >
                  {sharedNotice ? <Check size={18} className="text-[#0B7A3E]" /> : <Share2 size={18} />}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(fundi.id)}
                  aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#10243E] shadow-md transition hover:bg-white active:scale-95"
                >
                  <Heart
                    size={18}
                    className={isFavorite ? 'fill-rose-500 text-rose-500' : 'text-[#10243E]'}
                  />
                </button>
              </div>
            </div>

            {sharedNotice && (
              <div className="absolute right-3 bottom-3 rounded-xl bg-[#10243E]/90 px-3 py-1.5 text-xs font-semibold text-white">
                Lien du profil copié
              </div>
            )}
          </div>

          <div className="px-5 pb-5">
            {/* Overlapping Avatar */}
            <div className="-mt-11 mb-3 flex items-end justify-between gap-3">
              <div className="rounded-full border-4 border-white bg-white shadow-md">
                <FundiAvatar
                  fundi={fundi}
                  sizeClass="h-20 w-20"
                  roundedClass="rounded-full"
                  textClass="text-2xl"
                />
              </div>

              <span
                className={`mb-1 text-xs font-bold ${
                  fundi.availability === 'now' ? 'text-[#0B7A3E]' : 'text-[#C2410C]'
                }`}
              >
                {fundi.availability === 'now' ? 'Disponible maintenant' : 'Disponible dans 30 min'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#10243E]">
                {fundi.name}
              </h1>
              <BadgeCheck size={22} className="shrink-0 text-[#16B364]" aria-label="Vérifié" />
            </div>

            <p className="mt-0.5 text-sm font-semibold text-slate-600">
              {fundi.specialty} · {fundi.yearsExp} ans d’expérience
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1">
                <MapPin size={15} className="text-[#0B7A3E]" />
                {fundi.quartier}, {fundi.city} ({fundi.province}) ·{' '}
                <span className="tabular-nums">{formatDistance(fundi.distanceKm)}</span>
              </span>
            </div>

            <div className="mt-2 flex items-center gap-1.5 text-sm">
              <Star size={16} className="fill-[#FFB800] text-[#FFB800]" />
              <span className="font-bold text-[#10243E] tabular-nums">
                {formatRating(fundi.rating)}
              </span>
              <span className="text-slate-500 tabular-nums">
                · {allReviews.length} avis des voisins
              </span>
            </div>

            {/* Trust badges line (unboxed clean metadata) */}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3.5 text-xs font-semibold text-slate-700">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={15} className="text-[#0B7A3E]" />
                Identité vérifiée
              </span>
              <span className="inline-flex items-center gap-1.5">
                <IdCard size={15} className="text-[#2563EB]" />
                Carte d’identité
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Briefcase size={15} className="text-[#E59B00]" />
                {fundi.jobsCompleted} travaux
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-500">
                <Lock size={14} className="text-[#0B7A3E]" />
                Profil en lecture seule
              </span>
            </div>

            {/* Contact & Message buttons */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowContactSheet(true)}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#0B7A3E] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#096432] active:scale-[0.98]"
              >
                <Phone size={17} />
                Contacter
              </button>
              <button
                type="button"
                onClick={() => setShowChatSheet(true)}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-[#0B7A3E]/30 bg-[#EEF9F3] px-4 text-sm font-bold text-[#0B7A3E] transition hover:bg-[#DCF3E7] active:scale-[0.98]"
              >
                <MessageSquare size={17} />
                Message
              </button>
            </div>

            {/* Desktop primary book CTA */}
            <button
              type="button"
              onClick={() => onBook(fundi, selectedPkg)}
              className="mt-3 hidden min-h-[52px] w-full flex-col items-center justify-center rounded-2xl bg-[#10243E] px-4 py-2.5 text-white shadow-md transition hover:bg-[#193458] active:scale-[0.98] lg:flex"
            >
              <span className="text-sm font-extrabold">
                Réserver {fundi.name.split(' ')[0]}
              </span>
              <span className="text-xs text-white/80 tabular-nums">
                {selectedPkg ? `${selectedPkg.title} · ${formatFc(selectedPkg.priceFc)}` : `Dès ${formatFc(fundi.startingPriceFc)}`}
              </span>
            </button>
          </div>
        </section>

        {/* Right column: Tabs (À propos / Avis / Travaux) + packages */}
        <section className="space-y-5 lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs">
            <div className="grid grid-cols-3 border-b border-slate-100">
              {(
                [
                  {id: 'about', label: 'À propos'},
                  {id: 'reviews', label: `Avis (${allReviews.length})`},
                  {id: 'works', label: 'Travaux'},
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative min-h-[50px] px-2 text-sm font-bold whitespace-nowrap transition ${
                      active ? 'text-[#0B7A3E]' : 'text-slate-500 hover:text-[#10243E]'
                    }`}
                  >
                    {tab.label}
                    {active && (
                      <span className="absolute right-4 bottom-0 left-4 h-0.5 rounded-full bg-[#0B7A3E]" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="p-5">
              {activeTab === 'about' && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-display text-base font-extrabold text-[#10243E]">
                      Présentation
                    </h2>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-slate-600">
                      {fundi.bio}
                    </p>
                  </div>

                  <div>
                    <h2 className="font-display text-base font-extrabold text-[#10243E]">
                      Quartiers couverts
                    </h2>
                    <p className="mt-1.5 text-sm font-medium text-slate-600">
                      {fundi.zones.join(' · ')}
                    </p>
                  </div>

                  <div>
                    <h2 className="font-display text-base font-extrabold text-[#10243E]">
                      Garanties Tumaini
                    </h2>
                    <ul className="mt-2 space-y-2 text-sm text-slate-700">
                      <li className="flex items-center gap-2">
                        <BadgeCheck size={16} className="shrink-0 text-[#0B7A3E]" />
                        Identité et photo vérifiées en RDC ({fundi.province})
                      </li>
                      <li className="flex items-center gap-2">
                        <ShieldCheck size={16} className="shrink-0 text-[#0B7A3E]" />
                        Argent bloqué jusqu’à votre validation finale
                      </li>
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-base font-extrabold text-[#10243E]">
                      Avis des voisins
                    </h2>
                    <span className="text-xs font-semibold text-[#0B7A3E] tabular-nums">
                      Note moyenne {formatRating(fundi.rating)} / 5
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {allReviews.map((review) => (
                      <article key={review.id} className="py-3.5 first:pt-0 last:pb-0">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-display text-sm font-bold text-[#10243E]">
                              {review.author}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {review.quartier} · {review.dateLabel}
                              {review.verifiedNeighbor && (
                                <span className="ml-2 font-semibold text-[#0B7A3E]">
                                  · Voisin vérifié
                                </span>
                              )}
                            </p>
                          </div>

                          <div
                            className="flex shrink-0 items-center gap-0.5"
                            aria-label={`${review.rating} étoiles sur 5`}
                          >
                            {Array.from({length: 5}).map((_, i) => (
                              <Star
                                key={i}
                                size={13}
                                className={
                                  i < review.rating
                                    ? 'fill-[#FFB800] text-[#FFB800]'
                                    : 'text-slate-200'
                                }
                              />
                            ))}
                          </div>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-slate-700">
                          {review.comment}
                        </p>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'works' && (
                <div className="space-y-3.5">
                  <h2 className="font-display text-base font-extrabold text-[#10243E]">
                    Photos des travaux récents
                  </h2>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {fundi.works.map((work) => (
                      <div
                        key={work.id}
                        className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white"
                      >
                        <div
                          className="flex h-36 w-full items-center justify-center overflow-hidden"
                          style={{backgroundColor: work.colorTint}}
                        >
                          {work.image ? (
                            <img
                              src={work.image}
                              alt={work.title}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="px-4 text-center">
                              <ShieldCheck size={28} className="mx-auto text-[#0B7A3E]" />
                              <p className="mt-1.5 text-xs font-bold text-[#10243E]">
                                Travail validé par un voisin
                              </p>
                            </div>
                          )}
                        </div>
                        <div className="p-3">
                          <p className="font-display text-sm font-bold text-[#10243E]">
                            {work.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {work.quartier} · {work.dateLabel}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Selectable Service Packages */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h2 className="font-display text-base font-extrabold text-[#10243E]">
              Choisir l’intervention
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Prix bloqué en sécurité — vous payez uniquement après validation
            </p>
            <div className="mt-3.5 space-y-2.5">
              {fundi.packages.map((pkg) => {
                const selected = pkg.id === selectedPkg?.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => setSelectedPkgId(pkg.id)}
                    className={`flex min-h-[60px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                      selected
                        ? 'border-[#0B7A3E] bg-[#EEF9F3] ring-1 ring-[#0B7A3E]'
                        : 'border-slate-200 bg-white hover:border-[#0B7A3E]/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-[#10243E]">
                        {pkg.title}
                      </p>
                      <p className="text-xs text-slate-500">Durée estimée : {pkg.duration}</p>
                    </div>
                    <span className="shrink-0 font-display text-base font-extrabold text-[#0B7A3E] tabular-nums">
                      {formatFc(pkg.priceFc)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Mobile Sticky CTA */}
      <div className="fixed right-0 bottom-16 left-0 z-30 border-t border-slate-200/80 bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <button
          type="button"
          onClick={() => onBook(fundi, selectedPkg)}
          className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl bg-[#0B7A3E] px-5 text-white shadow-lg shadow-[#0B7A3E]/25 active:scale-[0.98]"
        >
          <span className="font-display text-base font-extrabold">
            Réserver {fundi.name.split(' ')[0]}
          </span>
          <span className="text-sm font-bold text-white/95 tabular-nums">
            {selectedPkg ? formatFc(selectedPkg.priceFc) : `Dès ${formatFc(fundi.startingPriceFc)}`}
          </span>
        </button>
      </div>

      {/* Contact Sheet */}
      {showContactSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setShowContactSheet(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#10243E]">
                  Contacter {fundi.name}
                </h2>
                <p className="text-sm text-slate-600">
                  {fundi.specialty} · Quartier {fundi.quartier}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowContactSheet(false)}
                aria-label="Fermer"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {loadingContact ? (
                <div className="rounded-2xl bg-[#F4F7F5] p-5 text-center text-sm font-medium text-slate-600">
                  Chargement des coordonnées...
                </div>
              ) : contactBlocked ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-center text-xs leading-relaxed text-amber-900">
                  Ce travailleur a choisi de réserver ses coordonnées directes aux comptes connectés et vérifiés. Connectez-vous dans l’onglet <strong>Profil</strong> ou envoyez-lui un message.
                </div>
              ) : (
                <>
                  {effectivePhone && (
                    <div className="rounded-2xl bg-[#F4F7F5] p-4 text-center">
                      <p className="text-xs font-semibold text-slate-500">
                        Téléphone de contact (lecture seule)
                      </p>
                      <p className="mt-1 font-display text-2xl font-extrabold text-[#10243E] tabular-nums">
                        {revealPhone ? effectivePhone : maskPhoneNumber(effectivePhone)}
                      </p>
                      {!revealPhone && (
                        <button
                          type="button"
                          onClick={() => setRevealPhone(true)}
                          className="mt-2 text-xs font-bold text-[#0B7A3E] underline-offset-2 hover:underline"
                        >
                          Afficher le numéro complet
                        </button>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-2.5">
                    {safeTelHref && (
                      <a
                        href={safeTelHref}
                        className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#0B7A3E] text-sm font-bold text-white transition hover:bg-[#096432]"
                      >
                        <Phone size={18} />
                        Appeler maintenant
                      </a>
                    )}
                    {safeWhatsAppHref && (
                      <a
                        href={safeWhatsAppHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#16A34A] text-sm font-bold text-white transition hover:bg-[#15803D]"
                      >
                        <MessageCircle size={18} />
                        Contacter sur WhatsApp
                      </a>
                    )}
                    {safeMailtoHref && (
                      <a
                        href={safeMailtoHref}
                        className="flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-[#10243E]/15 bg-[#F4F7F5] px-3 text-sm font-bold text-[#10243E] transition hover:bg-slate-200/70"
                      >
                        <Mail size={17} />
                        <span className="truncate">{effectiveEmail}</span>
                      </a>
                    )}
                    {effectivePhone && (
                      <button
                        type="button"
                        onClick={() => {
                          setRevealPhone(true);
                          handleCopyPhone();
                        }}
                        className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white text-sm font-bold text-[#10243E] transition hover:bg-slate-50"
                      >
                        {copiedPhone ? <Check size={17} className="text-[#0B7A3E]" /> : null}
                        {copiedPhone ? 'Numéro copié' : 'Copier le numéro'}
                      </button>
                    )}
                  </div>
                </>
              )}
              <p className="text-center text-[11px] text-slate-500">
                Coordonnées fournies par le titulaire du compte · aucun visiteur ne peut modifier ce profil.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Message Sheet */}
      {showChatSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setShowChatSheet(false)}
        >
          <div
            className="flex max-h-[82vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-3">
                <FundiAvatar fundi={fundi} sizeClass="h-10 w-10" roundedClass="rounded-full" />
                <div>
                  <p className="font-display text-sm font-bold text-[#10243E]">
                    {fundi.name}
                  </p>
                  <p className="text-xs font-semibold text-[#0B7A3E]">
                    Répond généralement en 5 min
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowChatSheet(false)}
                aria-label="Fermer la discussion"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto bg-[#F4F7F5] p-4">
              {messages.length === 0 ? (
                <p className="rounded-2xl bg-white p-3.5 text-center text-xs text-slate-600">
                  Écrivez votre problème en français, lingala, swahili, tshiluba ou kikongo. {fundi.name.split(' ')[0]} vous répond vite.
                </p>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm shadow-xs ${
                        msg.sender === 'user'
                          ? 'rounded-br-md bg-[#0B7A3E] text-white'
                          : 'rounded-bl-md bg-white text-[#10243E]'
                      }`}
                    >
                      <p>{msg.text}</p>
                      <p
                        className={`mt-1 text-[10px] ${
                          msg.sender === 'user' ? 'text-white/75' : 'text-slate-400'
                        }`}
                      >
                        {msg.time}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleChatSubmit}
              className="flex items-center gap-2 border-t border-slate-100 bg-white p-3"
            >
              <input
                type="text"
                maxLength={500}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Écrire un message..."
                className="min-h-[44px] flex-1 rounded-xl bg-[#F4F7F5] px-3.5 text-sm text-[#10243E] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B7A3E]/30"
              />
              <button
                type="submit"
                disabled={!chatInput.trim()}
                aria-label="Envoyer"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0B7A3E] text-white transition hover:bg-[#096432] disabled:opacity-45"
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
