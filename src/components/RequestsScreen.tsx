import {useState} from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock,
  Lock,
  Plus,
} from 'lucide-react';
import {
  FUNDIS,
  formatFc,
  getProviderById,
} from '../data/tumainiData';
import {t} from '../i18n/translations';
import type {AppLanguage, Booking, BookingStatus, Fundi} from '../types/tumaini';
import {FundiAvatar} from './BrandMark';

interface RequestsScreenProps {
  fundis?: Fundi[];
  language: AppLanguage;
  bookings: Booking[];
  onOpenBooking: (booking: Booking) => void;
  onNewRequest: () => void;
}

type RequestFilter = 'all' | 'active' | 'done';

const STATUS_META: Record<
  BookingStatus,
  {label: string; textColor: string; bgColor: string; icon: 'lock' | 'clock' | 'check' | 'alert'}
> = {
  bloque: {
    label: 'Argent bloqué',
    textColor: '#B45309',
    bgColor: '#FFF4D6',
    icon: 'lock',
  },
  termine_a_valider: {
    label: 'À valider',
    textColor: '#0B7A3E',
    bgColor: '#E3F8EA',
    icon: 'clock',
  },
  libere: {
    label: 'Payé & terminé',
    textColor: '#0B7A3E',
    bgColor: '#EEF9F3',
    icon: 'check',
  },
  litige: {
    label: 'Litige ouvert',
    textColor: '#BE123C',
    bgColor: '#FFEBEF',
    icon: 'alert',
  },
  rembourse: {
    label: 'Remboursé (-1 %)',
    textColor: '#334155',
    bgColor: '#F1F5F9',
    icon: 'check',
  },
};

export function RequestsScreen({
  fundis = FUNDIS,
  language,
  bookings,
  onOpenBooking,
  onNewRequest,
}: RequestsScreenProps) {
  const ui = t(language);
  const [filter, setFilter] = useState<RequestFilter>('all');

  const filtered = bookings.filter((b) => {
    if (filter === 'active') return b.status !== 'libere' && b.status !== 'rembourse';
    if (filter === 'done') return b.status === 'libere' || b.status === 'rembourse';
    return true;
  });

  return (
    <div className="animate-screen-in mx-auto max-w-3xl space-y-5 pb-10">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#10243E]">
            {ui.navRequests}
          </h1>
          <p className="text-sm text-slate-600">
            {ui.escrowTitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onNewRequest}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-2xl bg-[#0B7A3E] px-4 text-sm font-bold text-white shadow-xs transition hover:bg-[#096432]"
        >
          <Plus size={17} />
          <span className="hidden sm:inline">Nouvelle demande</span>
          <span className="sm:hidden">Nouveau</span>
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-2 rounded-2xl bg-white p-1.5 border border-slate-200/80 w-fit">
        {(
          [
            {id: 'all', label: `Toutes (${bookings.length})`},
            {
              id: 'active',
              label: `En cours (${bookings.filter((b) => b.status !== 'libere' && b.status !== 'rembourse').length})`,
            },
            {
              id: 'done',
              label: `Terminées (${bookings.filter((b) => b.status === 'libere' || b.status === 'rembourse').length})`,
            },
          ] as const
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[38px] whitespace-nowrap rounded-xl px-4 text-xs font-bold transition sm:text-sm ${
                active
                  ? 'bg-[#0B7A3E] text-white'
                  : 'text-slate-600 hover:text-[#10243E]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-10 text-center">
          <p className="font-display text-lg font-bold text-[#10243E]">
            Aucune demande ici pour l’instant
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Trouvez un fundi vérifié près de chez vous en quelques secondes.
          </p>
          <button
            type="button"
            onClick={onNewRequest}
            className="mt-5 min-h-[48px] rounded-2xl bg-[#0B7A3E] px-6 text-sm font-bold text-white"
          >
            Trouver un fundi
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((booking) => {
            const fundi = fundis.find((f) => f.id === booking.fundiId);
            if (!fundi) return null;
            const provider = getProviderById(booking.provider);
            const meta = STATUS_META[booking.status];

            return (
              <button
                key={booking.id}
                type="button"
                onClick={() => onOpenBooking(booking)}
                className="flex w-full items-center gap-3.5 rounded-3xl border border-slate-200/80 bg-white p-4 text-left shadow-xs transition hover:border-[#0B7A3E]/50 active:scale-[0.99]"
              >
                <FundiAvatar fundi={fundi} sizeClass="h-14 w-14" roundedClass="rounded-2xl" />

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="truncate font-display text-base font-extrabold text-[#10243E]">
                      {fundi.name}
                    </p>
                    <span className="shrink-0 font-display text-base font-extrabold text-[#10243E] tabular-nums">
                      {formatFc(booking.amountFc)}
                    </span>
                  </div>

                  <p className="truncate text-sm text-slate-600">
                    {booking.taskTitle} · {booking.quartier}
                    {booking.province ? ` (${booking.province})` : ''}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span
                      className="inline-flex items-center gap-1 font-bold"
                      style={{color: meta.textColor}}
                    >
                      {meta.icon === 'lock' && <Lock size={12} />}
                      {meta.icon === 'clock' && <Clock size={12} />}
                      {meta.icon === 'check' && <CheckCircle2 size={12} />}
                      {meta.icon === 'alert' && <AlertTriangle size={12} />}
                      {meta.label}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-500">{provider.name}</span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-500">{booking.createdAt}</span>
                  </div>
                </div>

                <ChevronRight size={20} className="shrink-0 text-slate-400" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
