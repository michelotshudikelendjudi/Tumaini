import {useMemo, useState} from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  MapPin,
  Mic,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import {DRC_PROVINCES, PROVINCE_MAP} from '../data/drcProvinces';
import {
  FUNDIS,
  SERVICES,
  formatDistance,
  formatFc,
  formatRating,
} from '../data/tumainiData';
import {t} from '../i18n/translations';
import type {
  AppLanguage,
  Fundi,
  Province,
  Quartier,
  ServiceId,
} from '../types/tumaini';
import {FundiAvatar} from './BrandMark';

interface FundiListScreenProps {
  fundis?: Fundi[];
  language: AppLanguage;
  selectedProvince: Province;
  selectedQuartier: Quartier;
  initialProvinceFilter?: Province | 'all';
  initialService: ServiceId | 'all';
  initialQuery?: string;
  onBack: () => void;
  onOpenVoice: () => void;
  onSelectFundi: (fundi: Fundi) => void;
}

type SortOption = 'distance' | 'rating' | 'available' | 'price';

export function FundiListScreen({
  fundis = FUNDIS,
  language,
  selectedProvince,
  selectedQuartier,
  initialProvinceFilter = 'all',
  initialService,
  initialQuery = '',
  onBack,
  onOpenVoice,
  onSelectFundi,
}: FundiListScreenProps) {
  const ui = t(language);
  const [serviceFilter, setServiceFilter] = useState<ServiceId | 'all'>(initialService);
  const [provinceFilter, setProvinceFilter] = useState<Province | 'all'>(
    initialProvinceFilter,
  );
  const [nearOnly, setNearOnly] = useState(false);
  const [topRatedOnly, setTopRatedOnly] = useState(false);
  const [searchText, setSearchText] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<SortOption>('distance');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const filteredFundis = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return fundis
      .filter((fundi) => {
        if (provinceFilter !== 'all' && fundi.province !== provinceFilter) return false;
        if (serviceFilter !== 'all') {
          const matchesPrimary = fundi.serviceId === serviceFilter;
          const matchesSecondary = fundi.secondaryServices?.includes(serviceFilter);
          if (!matchesPrimary && !matchesSecondary) return false;
        }
        if (nearOnly && fundi.distanceKm > 2) return false;
        if (topRatedOnly && fundi.rating < 4.7) return false;
        if (q) {
          const hay = `${fundi.name} ${fundi.specialty} ${fundi.province} ${fundi.city} ${fundi.quartier} ${fundi.bio}`.toLowerCase();
          const terms = q.split(/\s+/).filter((term) => term.length > 2);
          if (terms.length > 0 && !terms.some((term) => hay.includes(term))) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'price') return a.startingPriceFc - b.startingPriceFc;
        if (sortBy === 'available') {
          if (a.availability !== b.availability) return a.availability === 'now' ? -1 : 1;
          return a.distanceKm - b.distanceKm;
        }
        const aProv = a.province === selectedProvince ? -1 : 0;
        const bProv = b.province === selectedProvince ? -1 : 0;
        if (aProv !== bProv) return aProv - bProv;
        return a.distanceKm - b.distanceKm;
      });
  }, [
    fundis,
    provinceFilter,
    serviceFilter,
    nearOnly,
    topRatedOnly,
    searchText,
    sortBy,
    selectedProvince,
  ]);

  const userPin =
    PROVINCE_MAP[provinceFilter === 'all' ? selectedProvince : provinceFilter]?.mapPos ??
    PROVINCE_MAP['Haut-Katanga'].mapPos;

  const headerTitle =
    serviceFilter === 'all' ? ui.verifiedNearby : ui.services[serviceFilter];

  return (
    <div className="animate-screen-in space-y-5 pb-10">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Retour à l'accueil"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200/80 bg-white text-[#10243E] shadow-xs transition hover:border-[#0B7A3E]/40 active:scale-95"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="min-w-0">
            <h1 className="truncate font-display text-xl font-extrabold text-[#10243E] sm:text-2xl">
              {headerTitle}
            </h1>
            <p className="text-xs text-slate-600 sm:text-sm">
              {provinceFilter === 'all'
                ? `${ui.allProvincesLabel} (26 RDC)`
                : provinceFilter}
              {provinceFilter === selectedProvince && ` · ${selectedQuartier}`}
              {filteredFundis.length > 0 && ` · ${filteredFundis.length}`}
            </p>
          </div>
        </div>

        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setShowSortMenu((prev) => !prev)}
            aria-label="Trier la liste"
            className="flex h-11 items-center gap-2 rounded-2xl border border-slate-200/80 bg-white px-3.5 text-sm font-bold text-[#10243E] shadow-xs transition hover:border-[#0B7A3E]/40"
          >
            <SlidersHorizontal size={17} />
            <span className="hidden sm:inline">Trier</span>
          </button>

          {showSortMenu && (
            <div className="absolute top-full right-0 z-30 mt-2 w-52 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
              {(
                [
                  {id: 'distance', label: 'Plus proches'},
                  {id: 'available', label: 'Disponibles maintenant'},
                  {id: 'rating', label: 'Mieux notés'},
                  {id: 'price', label: 'Prix le plus bas'},
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSortBy(opt.id);
                    setShowSortMenu(false);
                  }}
                  className={`flex min-h-[42px] w-full items-center justify-between rounded-xl px-3 text-sm font-semibold transition ${
                    sortBy === opt.id
                      ? 'bg-[#0B7A3E] text-white'
                      : 'text-[#10243E] hover:bg-[#F4F7F5]'
                  }`}
                >
                  <span>{opt.label}</span>
                  {sortBy === opt.id && <BadgeCheck size={16} />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Search + Province filter */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
        <div className="flex min-h-[48px] items-center gap-2 rounded-2xl border border-slate-200/80 bg-white pl-4 pr-2 shadow-xs focus-within:border-[#0B7A3E] sm:col-span-7">
          <Search size={18} className="shrink-0 text-slate-400" />
          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder={ui.searchPlaceholder}
            className="w-full min-w-0 bg-transparent py-2.5 text-sm text-[#10243E] placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onOpenVoice}
            aria-label={ui.voiceTitle}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F6EE] text-[#0B7A3E] transition hover:bg-[#0B7A3E] hover:text-white"
          >
            <Mic size={18} />
          </button>
        </div>

        <select
          aria-label="Filtrer par province de la RDC"
          value={provinceFilter}
          onChange={(e) => setProvinceFilter(e.target.value as Province | 'all')}
          className="min-h-[48px] rounded-2xl border border-slate-200/80 bg-white px-3.5 text-sm font-bold text-[#10243E] shadow-xs focus:border-[#0B7A3E] focus:outline-none sm:col-span-5"
        >
          <option value="all">{ui.allProvincesLabel} (26 RDC)</option>
          {DRC_PROVINCES.map((p) => (
            <option key={p.name} value={p.name}>
              {p.name} ({p.capital})
            </option>
          ))}
        </select>
      </div>

      {/* Horizontal filter bar */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => {
            setServiceFilter('all');
            setProvinceFilter('all');
            setNearOnly(false);
            setTopRatedOnly(false);
          }}
          className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-4 text-sm font-bold transition ${
            serviceFilter === 'all' &&
            provinceFilter === 'all' &&
            !nearOnly &&
            !topRatedOnly
              ? 'bg-[#0B7A3E] text-white shadow-xs'
              : 'border border-slate-200/80 bg-white text-[#10243E] hover:border-[#0B7A3E]/40'
          }`}
        >
          Tous
        </button>

        {SERVICES.slice(0, 7).map((srv) => {
          const active = serviceFilter === srv.id;
          return (
            <button
              key={srv.id}
              type="button"
              onClick={() => setServiceFilter(active ? 'all' : srv.id)}
              className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-3.5 text-sm font-bold transition ${
                active
                  ? 'bg-[#0B7A3E] text-white shadow-xs'
                  : 'border border-slate-200/80 bg-white text-[#10243E] hover:border-[#0B7A3E]/40'
              }`}
            >
              {ui.services[srv.id]}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setNearOnly((prev) => !prev)}
          className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-3.5 text-sm font-bold transition ${
            nearOnly
              ? 'bg-[#10243E] text-white'
              : 'border border-slate-200/80 bg-white text-[#10243E] hover:border-[#0B7A3E]/40'
          }`}
        >
          ≤ 2 km
        </button>

        <button
          type="button"
          onClick={() => setTopRatedOnly((prev) => !prev)}
          className={`inline-flex min-h-[40px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-3.5 text-sm font-bold transition ${
            topRatedOnly
              ? 'bg-[#FFB800] text-[#10243E]'
              : 'border border-slate-200/80 bg-white text-[#10243E] hover:border-[#0B7A3E]/40'
          }`}
        >
          <Star size={14} className="fill-current" />
          4,7+
        </button>
      </div>

      {/* Main content split: DRC map + list on desktop */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Interactive DRC National Map */}
        <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs lg:sticky lg:top-20 lg:col-span-5">
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EEF3EC] lg:aspect-[4/3]">
            <svg
              viewBox="0 0 360 245"
              className="h-full w-full"
              role="img"
              aria-label="Carte des 26 provinces de la RDC et des fundis vérifiés"
            >
              <rect width="360" height="245" fill="#EAF2F8" />
              {/* Stylized DRC silhouette */}
              <path
                d="M42 162 L68 148 L96 140 L114 96 L128 52 L148 26 L190 22 L236 28 L278 36 L298 66 L292 106 L286 142 L284 176 L272 222 L244 226 L210 218 L192 184 L162 166 L126 176 L88 168 L52 178 Z"
                fill="#E2F0DF"
                stroke="#9EC5A8"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Congo River hint */}
              <path
                d="M52 165 Q96 145 124 108 T216 66 T248 118"
                fill="none"
                stroke="#9CC5E8"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Subtle radius ring around selected province */}
              <circle
                cx={userPin.x}
                cy={userPin.y}
                r="24"
                fill="#2563EB"
                fillOpacity="0.1"
                stroke="#2563EB"
                strokeOpacity="0.35"
                strokeDasharray="3 3"
              />

              {/* Reference dots for all 26 provinces */}
              {DRC_PROVINCES.map((prov) => (
                <circle
                  key={prov.name}
                  cx={prov.mapPos.x}
                  cy={prov.mapPos.y}
                  r="2.2"
                  fill="#64748B"
                  fillOpacity="0.45"
                >
                  <title>{`${prov.name} (${prov.capital})`}</title>
                </circle>
              ))}

              {/* Key regional labels */}
              <text x="64" y="139" fontSize="8" fontWeight="700" fill="#334155">
                Kinshasa
              </text>
              <text x="26" y="191" fontSize="7.5" fontWeight="700" fill="#334155">
                Matadi
              </text>
              <text x="122" y="23" fontSize="7.5" fontWeight="700" fill="#334155">
                Gemena
              </text>
              <text x="210" y="62" fontSize="8" fontWeight="700" fill="#334155">
                Kisangani
              </text>
              <text x="294" y="101" fontSize="8" fontWeight="700" fill="#334155">
                Goma
              </text>
              <text x="288" y="137" fontSize="7.5" fontWeight="700" fill="#334155">
                Bukavu
              </text>
              <text x="166" y="176" fontSize="7.5" fontWeight="700" fill="#334155">
                Mbuji-Mayi
              </text>
              <text x="180" y="226" fontSize="7.5" fontWeight="700" fill="#334155">
                Kolwezi
              </text>
              <text x="242" y="237" fontSize="8" fontWeight="700" fill="#334155">
                Lubumbashi
              </text>

              {/* Fundi pins */}
              {filteredFundis.map((fundi) => {
                const isSelected = highlightedId === fundi.id;
                const pos = PROVINCE_MAP[fundi.province]?.mapPos ?? fundi.mapPos;
                return (
                  <g
                    key={fundi.id}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    onClick={() => setHighlightedId(fundi.id)}
                    style={{cursor: 'pointer'}}
                  >
                    <circle
                      r={isSelected ? 11 : 8.5}
                      fill={
                        isSelected
                          ? '#FFB800'
                          : fundi.availability === 'now'
                            ? '#0B7A3E'
                            : '#EA580C'
                      }
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <text
                      textAnchor="middle"
                      y="3"
                      fontSize="7"
                      fontWeight="800"
                      fill={isSelected ? '#10243E' : '#FFFFFF'}
                    >
                      {fundi.initials}
                    </text>
                  </g>
                );
              })}

              {/* Selected province marker */}
              <g transform={`translate(${userPin.x}, ${userPin.y})`}>
                <circle r="4.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
              </g>
            </svg>

            <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-xl bg-white/95 px-2.5 py-1.5 text-xs font-bold text-[#10243E] shadow-sm backdrop-blur-sm">
              <MapPin size={13} className="text-[#2563EB]" />
              {provinceFilter === 'all' ? 'RDC · 26 provinces' : provinceFilter}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-4 py-2.5 text-xs text-slate-600">
            <span className="font-medium">26 provinces couvertes</span>
            <span className="shrink-0 font-semibold text-[#0B7A3E] tabular-nums">
              {filteredFundis.length} dispo
            </span>
          </div>
        </section>

        {/* Fundi cards list */}
        <section className="space-y-3 lg:col-span-7">
          {filteredFundis.length === 0 ? (
            <div className="rounded-3xl border border-slate-200/80 bg-white p-8 text-center">
              <p className="font-display text-lg font-bold text-[#10243E]">
                Aucun fundi trouvé pour ce filtre
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Essayez d’afficher toutes les provinces ou tous les services.
              </p>
              <button
                type="button"
                onClick={() => {
                  setServiceFilter('all');
                  setProvinceFilter('all');
                  setNearOnly(false);
                  setTopRatedOnly(false);
                  setSearchText('');
                }}
                className="mt-4 min-h-[44px] rounded-xl bg-[#0B7A3E] px-5 text-sm font-bold text-white"
              >
                Voir tous les fundis
              </button>
            </div>
          ) : (
            filteredFundis.map((fundi) => {
              const isHighlighted = highlightedId === fundi.id;
              return (
                <div
                  key={fundi.id}
                  onClick={() => onSelectFundi(fundi)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectFundi(fundi);
                    }
                  }}
                  className={`flex cursor-pointer items-center gap-3.5 rounded-2xl border bg-white p-3.5 shadow-xs transition hover:border-[#0B7A3E]/50 active:scale-[0.99] sm:p-4 ${
                    isHighlighted
                      ? 'border-[#FFB800] ring-2 ring-[#FFB800]/35'
                      : 'border-slate-200/80'
                  }`}
                >
                  <FundiAvatar
                    fundi={fundi}
                    sizeClass="h-16 w-16 sm:h-[72px] sm:w-[72px]"
                    roundedClass="rounded-2xl"
                    textClass="text-lg"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h2 className="truncate font-display text-base font-extrabold text-[#10243E]">
                        {fundi.name}
                      </h2>
                      <BadgeCheck
                        size={17}
                        className="shrink-0 text-[#16B364]"
                        aria-label="Vérifié"
                      />
                    </div>
                    <p className="text-sm font-medium text-slate-600">
                      {fundi.specialty}
                    </p>
                    <p className="text-xs text-slate-500">
                      {fundi.province} · {fundi.quartier}
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">{formatDistance(fundi.distanceKm)}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">Dès {formatFc(fundi.startingPriceFc)}</span>
                    </p>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                      <span className="inline-flex items-center gap-1 font-bold text-[#10243E] tabular-nums">
                        <Star size={13} className="fill-[#FFB800] text-[#FFB800]" />
                        {formatRating(fundi.rating)}
                        <span className="font-normal text-slate-500">
                          ({fundi.reviewCount})
                        </span>
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 font-bold ${
                          fundi.availability === 'now'
                            ? 'text-[#0B7A3E]'
                            : 'text-[#C2410C]'
                        }`}
                      >
                        <Clock size={12} />
                        {fundi.availabilityLabel}
                      </span>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-xl bg-[#F4F7F5] px-3.5 py-2.5 text-sm font-bold text-[#0B7A3E]">
                    Voir
                  </span>
                </div>
              );
            })
          )}

          {/* Bottom trust bar */}
          <div className="flex items-center gap-3 rounded-2xl bg-[#0B7A3E] px-4 py-3.5 text-white shadow-sm">
            <ShieldCheck size={24} className="shrink-0 text-[#FFB800]" />
            <div>
              <p className="font-display text-sm font-bold">
                {ui.verifiedBanner}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
