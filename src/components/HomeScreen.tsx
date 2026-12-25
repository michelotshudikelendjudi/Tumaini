import {useState} from 'react';
import {
  ArrowRight,
  Bell,
  BadgeCheck,
  ChevronDown,
  Globe,
  MapPin,
  Mic,
  Search,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {DRC_PROVINCES, getProvinceInfo} from '../data/drcProvinces';
import {
  FUNDIS,
  SERVICES,
  formatDistance,
  formatFc,
  formatRating,
} from '../data/tumainiData';
import {DRC_LANGUAGES, t} from '../i18n/translations';
import type {
  AppLanguage,
  Fundi,
  Province,
  Quartier,
  ServiceId,
  UserProfile,
} from '../types/tumaini';
import {FundiAvatar, ServiceIcon, TumainiLogoMark} from './BrandMark';

interface HomeScreenProps {
  fundis?: Fundi[];
  profile: UserProfile;
  pendingValidationCount: number;
  onChangeLocation: (province: Province, quartier: Quartier) => void;
  onChangeLanguage: (language: AppLanguage) => void;
  onOpenSearch: (serviceId?: ServiceId | 'all', query?: string) => void;
  onOpenVoice: () => void;
  onSelectFundi: (fundi: Fundi) => void;
  onBookFundi: (fundi: Fundi) => void;
  onOpenRequests: () => void;
}

export function HomeScreen({
  fundis = FUNDIS,
  profile,
  pendingValidationCount,
  onChangeLocation,
  onChangeLanguage,
  onOpenSearch,
  onOpenVoice,
  onSelectFundi,
  onBookFundi,
  onOpenRequests,
}: HomeScreenProps) {
  const [searchInput, setSearchInput] = useState('');
  const [locationMenuOpen, setLocationMenuOpen] = useState(false);
  const [selectedProvDraft, setSelectedProvDraft] = useState<Province>(profile.province);
  const [activeSlide, setActiveSlide] = useState(0);

  const ui = t(profile.language);
  const provInfo = getProvinceInfo(selectedProvDraft);

  const heroSlides = [
    {
      title: ui.heroTitle,
      subtitle: ui.heroSubtitle,
      cta: ui.heroCta,
      action: 'list' as const,
    },
    {
      title: ui.escrowTitle,
      subtitle: 'M-Pesa, Airtel Money & Orange Money',
      cta: ui.navRequests,
      action: 'requests' as const,
    },
    {
      title: ui.voiceTitle,
      subtitle: ui.voiceTip,
      cta: ui.voiceTitle,
      action: 'voice' as const,
    },
  ];

  const nearbyFundis = [...fundis]
    .sort((a, b) => {
      const aProvMatch = a.province === profile.province ? -2 : 0;
      const bProvMatch = b.province === profile.province ? -2 : 0;
      if (aProvMatch !== bProvMatch) return aProvMatch - bProvMatch;
      const aQMatch = a.quartier === profile.quartier ? -1 : 0;
      const bQMatch = b.quartier === profile.quartier ? -1 : 0;
      if (aQMatch !== bQMatch) return aQMatch - bQMatch;
      return a.distanceKm - b.distanceKm;
    })
    .slice(0, 3);

  const currentHero = heroSlides[activeSlide];

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    onOpenSearch('all', searchInput.trim());
  }

  function handleHeroCta() {
    if (currentHero.action === 'voice') {
      onOpenVoice();
    } else if (currentHero.action === 'requests') {
      onOpenRequests();
    } else {
      onOpenSearch('all');
    }
  }

  return (
    <div className="animate-screen-in space-y-6 pb-8">
      {/* Greeting & location row */}
      <section className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-1 flex items-center gap-2 lg:hidden">
              <TumainiLogoMark size={30} />
              <span className="font-display text-sm font-extrabold tracking-wide text-[#0B7A3E]">
                TUMAINI
              </span>
            </div>
            <h1 className="font-display text-[26px] font-extrabold tracking-tight text-[#10243E] sm:text-3xl">
              {ui.greeting}, {profile.firstName}
            </h1>
            <p className="mt-0.5 text-[15px] text-slate-600">{ui.homeSubtitle}</p>
          </div>

          <button
            type="button"
            onClick={onOpenRequests}
            aria-label={ui.navRequests}
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200/80 bg-white text-[#10243E] shadow-xs transition hover:border-[#0B7A3E]/40 active:scale-95"
          >
            <Bell size={20} />
            {pendingValidationCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FFB800] px-1 text-[11px] font-bold text-[#10243E] tabular-nums">
                {pendingValidationCount}
              </span>
            )}
          </button>
        </div>

        {/* Language switcher (5 DRC languages: 1 official + 4 national) */}
        <div
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
          role="group"
          aria-label="Choisir la langue"
        >
          <Globe size={15} className="mr-0.5 shrink-0 text-[#0B7A3E]" aria-hidden="true" />
          {DRC_LANGUAGES.map((l) => {
            const active = profile.language === l.code;
            return (
              <button
                key={l.code}
                type="button"
                onClick={() => onChangeLanguage(l.code)}
                className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-xl px-3 text-xs font-bold transition ${
                  active
                    ? 'bg-[#0B7A3E] text-white shadow-xs'
                    : 'border border-slate-200/80 bg-white text-slate-700 hover:border-[#0B7A3E]/40'
                }`}
                aria-pressed={active}
                title={`${l.label} (${l.roleLabel})`}
              >
                {l.label}
              </button>
            );
          })}
        </div>

        {/* Province / Quartier selector & search row */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-center">
          <div className="relative lg:col-span-5">
            <button
              type="button"
              onClick={() => {
                setSelectedProvDraft(profile.province);
                setLocationMenuOpen((prev) => !prev);
              }}
              className="flex min-h-[48px] w-full items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white px-4 py-2.5 text-left shadow-xs transition hover:border-[#0B7A3E]/40"
              aria-expanded={locationMenuOpen}
            >
              <span className="flex min-w-0 items-center gap-2 text-sm">
                <MapPin size={17} className="shrink-0 text-[#0B7A3E]" />
                <span className="truncate font-semibold text-[#10243E]">
                  {profile.province}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="truncate text-slate-600">{profile.quartier}</span>
              </span>
              <ChevronDown
                size={18}
                className={`shrink-0 text-slate-500 transition-transform ${
                  locationMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {locationMenuOpen && (
              <div className="absolute top-full right-0 left-0 z-30 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                <label
                  htmlFor="home-province-select"
                  className="block text-xs font-bold text-slate-500"
                >
                  Province (26 provinces RDC)
                </label>
                <select
                  id="home-province-select"
                  value={selectedProvDraft}
                  onChange={(e) => setSelectedProvDraft(e.target.value as Province)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7F5] px-3 text-sm font-bold text-[#10243E] focus:border-[#0B7A3E] focus:bg-white focus:outline-none"
                >
                  {DRC_PROVINCES.map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name} — {p.capital}
                    </option>
                  ))}
                </select>

                <div className="mt-3 flex items-center justify-between gap-2 text-xs font-bold text-slate-500">
                  <span>
                    {provInfo.territories.length > 0
                      ? `Territoires & communes (${provInfo.capital})`
                      : `Communes (${provInfo.capital})`}
                  </span>
                  <span className="tabular-nums text-[#0B7A3E]">
                    {provInfo.territories.length > 0
                      ? `${provInfo.territories.length} territoires`
                      : `${provInfo.communes.length} communes`}
                  </span>
                </div>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  {provInfo.communes.map((q) => {
                    const selected =
                      selectedProvDraft === profile.province && q === profile.quartier;
                    return (
                      <button
                        key={q}
                        type="button"
                        onClick={() => {
                          onChangeLocation(selectedProvDraft, q);
                          setLocationMenuOpen(false);
                        }}
                        className={`flex min-h-[42px] items-center justify-between rounded-xl px-3 text-xs font-semibold transition ${
                          selected
                            ? 'bg-[#0B7A3E] text-white'
                            : 'bg-[#F4F7F5] text-[#10243E] hover:bg-[#E8F6EE]'
                        }`}
                      >
                        <span className="truncate">{q}</span>
                        {selected && <BadgeCheck size={15} className="shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex min-h-[48px] items-center gap-2 rounded-2xl border border-slate-200/80 bg-white pl-4 pr-2 shadow-xs focus-within:border-[#0B7A3E] focus-within:ring-2 focus-within:ring-[#0B7A3E]/15 lg:col-span-7"
          >
            <Search size={19} className="shrink-0 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={ui.searchPlaceholder}
              className="w-full min-w-0 bg-transparent py-2.5 text-[15px] text-[#10243E] placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={onOpenVoice}
              aria-label={ui.voiceTitle}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F6EE] text-[#0B7A3E] transition hover:bg-[#0B7A3E] hover:text-white active:scale-95"
            >
              <Mic size={19} />
            </button>
          </form>
        </div>
      </section>

      {/* Pending validation banner when a job awaits release */}
      {pendingValidationCount > 0 && (
        <button
          type="button"
          onClick={onOpenRequests}
          className="flex w-full items-center justify-between gap-4 rounded-2xl border border-[#FFB800]/50 bg-[#FFF9E6] px-4 py-3.5 text-left transition hover:bg-[#FFF3CC]"
        >
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-[#10243E]">
              {pendingValidationCount === 1
                ? 'Un travail est terminé et attend votre accord'
                : `${pendingValidationCount} travaux attendent votre validation`}
            </p>
            <p className="text-xs text-slate-600">{ui.doneSubtitle}</p>
          </div>
          <span className="shrink-0 rounded-xl bg-[#10243E] px-3 py-2 text-xs font-bold text-white whitespace-nowrap">
            Vérifier
          </span>
        </button>
      )}

      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B7A3E] via-[#0D8A46] to-[#16B364] p-5 text-white shadow-lg shadow-[#0B7A3E]/15 sm:p-7">
        <div className="flex items-center justify-between gap-4 sm:gap-8">
          <div className="relative z-10 flex min-w-0 items-end gap-4 sm:gap-6">
            <div className="hidden h-36 w-32 shrink-0 overflow-hidden rounded-2xl bg-[#0B7A3E]/30 shadow-inner sm:block">
              <img
                src="/assets/tumaini/hero_worker.jpg"
                alt="Fundi Tumaini souriant avec ses outils"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top"
              />
            </div>

            <div className="min-w-0 max-w-md space-y-2.5">
              <h2
                className="font-display text-xl font-extrabold leading-tight tracking-tight sm:text-2xl lg:text-3xl"
                style={{textWrap: 'balance'}}
              >
                {currentHero.title}
              </h2>
              <p className="text-sm text-white/90 sm:text-base">
                {currentHero.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleHeroCta}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#0B7A3E] shadow-sm transition hover:bg-[#F4F7F5] active:scale-[0.98]"
                >
                  {currentHero.cta}
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>

          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#0B7A3E]/25 sm:hidden">
            <img
              src="/assets/tumaini/hero_worker.jpg"
              alt="Fundi Tumaini"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-top"
            />
          </div>
        </div>

        {/* Carousel dots */}
        <div className="mt-4 flex items-center justify-end gap-2">
          {heroSlides.map((slide, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveSlide(idx)}
              aria-label={`Message ${idx + 1}: ${slide.title}`}
              className={`h-2 rounded-full transition-all ${
                idx === activeSlide
                  ? 'w-6 bg-white'
                  : 'w-2 bg-white/45 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </section>

      {/* 8 Services Grid */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-extrabold text-[#10243E] sm:text-xl">
            {ui.servicesHeading}
          </h2>
          <button
            type="button"
            onClick={() => onOpenSearch('all')}
            className="text-sm font-semibold text-[#0B7A3E] transition hover:underline whitespace-nowrap"
          >
            {ui.seeAll}
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
          {SERVICES.map((service) => (
            <button
              key={service.id}
              type="button"
              onClick={() => onOpenSearch(service.id)}
              className="group flex min-h-[96px] flex-col items-center justify-center gap-2 rounded-2xl px-1.5 py-3 text-center transition duration-150 hover:-translate-y-0.5 active:scale-[0.97] sm:min-h-[112px]"
              style={{backgroundColor: service.bgTint}}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/75 shadow-xs transition group-hover:scale-105">
                <ServiceIcon
                  serviceId={service.id}
                  color={service.iconColor}
                  size={24}
                />
              </span>
              <span className="text-[12px] font-bold leading-tight text-[#10243E] sm:text-sm">
                {ui.services[service.id]}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Verified Fundis */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-extrabold text-[#10243E] sm:text-xl">
            {ui.verifiedNearby}
          </h2>
          <button
            type="button"
            onClick={() => onOpenSearch('all')}
            className="text-sm font-semibold text-[#0B7A3E] transition hover:underline whitespace-nowrap"
          >
            {ui.seeMore}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
          {nearbyFundis.map((fundi) => (
            <div
              key={fundi.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:border-[#0B7A3E]/35"
            >
              <div className="flex items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onSelectFundi(fundi)}
                  className="shrink-0"
                  aria-label={`${ui.profileBtn} ${fundi.name}`}
                >
                  <FundiAvatar fundi={fundi} sizeClass="h-16 w-16" roundedClass="rounded-2xl" />
                </button>
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onSelectFundi(fundi)}
                    className="flex items-center gap-1.5 text-left"
                  >
                    <span className="truncate font-display text-base font-bold text-[#10243E]">
                      {fundi.name}
                    </span>
                    <BadgeCheck
                      size={17}
                      className="shrink-0 text-[#16B364]"
                      aria-label="Identité vérifiée"
                    />
                  </button>
                  <p className="text-sm text-slate-600 truncate">
                    {fundi.specialty} · {fundi.province}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5 text-sm">
                    <Star size={14} className="fill-[#FFB800] text-[#FFB800]" />
                    <span className="font-bold text-[#10243E] tabular-nums">
                      {formatRating(fundi.rating)}
                    </span>
                    <span className="text-slate-500 tabular-nums">
                      ({fundi.reviewCount}) · {formatDistance(fundi.distanceKm)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B7A3E]">
                  <ShieldCheck size={15} />
                  {fundi.quartier}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectFundi(fundi)}
                    className="min-h-[40px] rounded-xl px-3 text-xs font-bold text-slate-600 transition hover:bg-slate-100 hover:text-[#10243E]"
                  >
                    {ui.profileBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => onBookFundi(fundi)}
                    className="min-h-[40px] rounded-xl bg-[#0B7A3E] px-4 text-sm font-bold text-white shadow-xs transition hover:bg-[#096432] active:scale-[0.97]"
                  >
                    {ui.bookBtn}
                  </button>
                </div>
              </div>
              <p className="sr-only">À partir de {formatFc(fundi.startingPriceFc)}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
