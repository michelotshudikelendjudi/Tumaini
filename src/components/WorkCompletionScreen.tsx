import {useState} from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import {
  FUNDIS,
  formatFc,
  getProviderById,
} from '../data/tumainiData';
import {maskPhoneNumber} from '../utils/validation';
import {t} from '../i18n/translations';
import type {AppLanguage, Booking, Fundi} from '../types/tumaini';
import {FundiAvatar} from './BrandMark';

interface WorkCompletionScreenProps {
  fundis?: Fundi[];
  language: AppLanguage;
  booking: Booking;
  onBack: () => void;
  onMarkReadyForReview: (bookingId: string) => void;
  onReleasePayment: (bookingId: string, rating: number, comment: string) => void;
  onReportIssue: (bookingId: string, reason: string, note: string) => void;
  onNewService: () => void;
}

const RATING_LABELS: Record<number, string> = {
  1: '1 — Insatisfait',
  2: '2 — Moyen',
  3: '3 — Correct',
  4: '4 — Très bien',
  5: '5 — Excellent',
};

const ISSUE_REASONS = [
  'Travail incomplet',
  'Problème non résolu',
  'Retard important',
  'Tarif contesté',
  'Autre souci',
];

export function WorkCompletionScreen({
  fundis = FUNDIS,
  language,
  booking,
  onBack,
  onMarkReadyForReview,
  onReleasePayment,
  onReportIssue,
  onNewService,
}: WorkCompletionScreenProps) {
  const ui = t(language);
  const fundi = fundis.find((f) => f.id === booking.fundiId);
  const provider = getProviderById(booking.provider);

  const [rating, setRating] = useState(booking.rating ?? 5);
  const [comment, setComment] = useState(booking.reviewComment ?? '');
  const [showIssueSheet, setShowIssueSheet] = useState(false);
  const [issueReason, setIssueReason] = useState(ISSUE_REASONS[0]);
  const [issueNote, setIssueNote] = useState('');

  if (!fundi) return null;

  function handleIssueSubmit(e: React.FormEvent) {
    e.preventDefault();
    onReportIssue(booking.id, issueReason, issueNote.trim());
    setShowIssueSheet(false);
  }

  return (
    <div className="animate-screen-in mx-auto max-w-xl space-y-5 pb-12">
      {/* Top nav */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Retour"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200/80 bg-white text-[#10243E] shadow-xs transition hover:border-[#0B7A3E]/40 active:scale-95"
        >
          <ArrowLeft size={20} />
        </button>
        <span className="text-xs font-bold text-slate-500 tabular-nums">
          Demande {booking.id}
        </span>
        <span className="w-11" aria-hidden="true" />
      </div>

      {/* Main Card */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        {/* Subtle confetti shapes when finished or released */}
        {(booking.status === 'termine_a_valider' || booking.status === 'libere') && (
          <div className="pointer-events-none absolute top-0 right-0 left-0 h-24 overflow-hidden" aria-hidden="true">
            <span className="animate-confetti absolute top-3 left-[12%] h-3 w-3 rotate-12 rounded-sm bg-[#FFB800]" />
            <span className="animate-confetti absolute top-5 left-[28%] h-2.5 w-2.5 rounded-full bg-[#16B364]" style={{animationDelay: '100ms'}} />
            <span className="animate-confetti absolute top-2 right-[26%] h-3.5 w-2 rotate-45 rounded-sm bg-[#2563EB]" style={{animationDelay: '160ms'}} />
            <span className="animate-confetti absolute top-4 right-[10%] h-3 w-3 -rotate-12 rounded-sm bg-[#FFB800]" style={{animationDelay: '60ms'}} />
            <span className="animate-confetti absolute top-10 left-[18%] h-2 w-4 -rotate-45 rounded-sm bg-[#0B7A3E]" style={{animationDelay: '220ms'}} />
            <span className="animate-confetti absolute top-9 right-[16%] h-2.5 w-2.5 rounded-full bg-[#EA580C]" style={{animationDelay: '190ms'}} />
          </div>
        )}

        {/* Header Icon & Status */}
        <div className="relative text-center">
          {booking.status === 'bloque' && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF4D6] text-[#D97706] shadow-inner">
                <Lock size={30} />
              </div>
              <h1 className="mt-4 font-display text-2xl font-extrabold text-[#10243E]">
                Argent bloqué en sécurité
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                <strong className="text-[#10243E]">{formatFc(booking.amountFc)}</strong> sont protégés via {provider.name}. {fundi.name} est en route vers {booking.quartier}.
              </p>
            </>
          )}

          {booking.status === 'termine_a_valider' && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#16B364] to-[#0B7A3E] text-white shadow-lg shadow-[#0B7A3E]/25">
                <Check size={34} strokeWidth={3} />
              </div>
              <h1 className="mt-4 font-display text-2xl font-extrabold text-[#10243E]">
                {ui.doneTitle}
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                {fundi.name} — {ui.doneSubtitle}
              </p>
            </>
          )}

          {booking.status === 'libere' && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#16B364] to-[#0B7A3E] text-white shadow-lg shadow-[#0B7A3E]/25">
                <CheckCircle2 size={36} />
              </div>
              <h1 className="mt-4 font-display text-2xl font-extrabold text-[#10243E]">
                Paiement libéré !
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Merci pour votre confiance. Votre avis aide les voisins de {booking.quartier}
                {booking.province ? ` (${booking.province})` : ''}.
              </p>
            </>
          )}

          {booking.status === 'litige' && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                <AlertTriangle size={32} />
              </div>
              <h1 className="mt-4 font-display text-2xl font-extrabold text-[#10243E]">
                Problème signalé
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Vos <strong className="text-[#10243E] tabular-nums">{formatFc(booking.amountFc)}</strong> restent bloqués en sécurité. Notre équipe RDC vous contacte au <span className="tabular-nums">{maskPhoneNumber(booking.phone)}</span>.
              </p>
            </>
          )}
        </div>

        {/* Fundi strip */}
        <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-[#F4F7F5] p-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <FundiAvatar fundi={fundi} sizeClass="h-12 w-12" roundedClass="rounded-xl" />
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-[#10243E]">
                {fundi.name}
              </p>
              <p className="truncate text-xs text-slate-600">
                {booking.taskTitle} · {booking.quartier}
                {booking.province ? ` (${booking.province})` : ''}
              </p>
            </div>
          </div>
          <span className="shrink-0 font-display text-base font-extrabold text-[#10243E] tabular-nums">
            {formatFc(booking.amountFc)}
          </span>
        </div>

        {/* Work photo proof */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
          <div className="flex h-44 w-full items-center justify-center overflow-hidden bg-[#EEF3EF]">
            {booking.completedPhoto ? (
              <img
                src={booking.completedPhoto}
                alt={booking.completedCaption}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="px-6 text-center">
                <ShieldCheck size={34} className="mx-auto text-[#0B7A3E]" />
                <p className="mt-2 font-display text-sm font-bold text-[#10243E]">
                  {booking.completedCaption}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Preuve envoyée par {fundi.name}
                </p>
              </div>
            )}
          </div>
          <div className="flex items-center justify-between gap-2 px-4 py-3">
            <div>
              <p className="font-display text-sm font-bold text-[#10243E]">
                Photo du travail
              </p>
              <p className="text-xs text-slate-600">{booking.completedCaption}</p>
            </div>
            <Check size={20} className="shrink-0 text-[#0B7A3E]" />
          </div>
        </div>

        {/* State-specific Actions */}
        {booking.status === 'bloque' && (
          <div className="mt-5 space-y-3">
            <button
              type="button"
              onClick={() => onMarkReadyForReview(booking.id)}
              className="flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-[#0B7A3E] px-5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#096432] active:scale-[0.98]"
            >
              Simuler : {fundi.name.split(' ')[0]} a terminé le travail
            </button>
            <button
              type="button"
              onClick={() => setShowIssueSheet(true)}
              className="flex min-h-[48px] w-full items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 text-sm font-bold text-[#10243E] transition hover:bg-slate-50"
            >
              Signaler un problème
            </button>
          </div>
        )}

        {booking.status === 'termine_a_valider' && (
          <div className="mt-5 space-y-4">
            {/* Rating stars */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-sm font-bold text-[#10243E]">
                  Comment s’est passé le travail ?
                </p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      aria-label={`Noter ${value} sur 5`}
                      className="p-0.5 transition hover:scale-110"
                    >
                      <Star
                        size={26}
                        className={
                          value <= rating
                            ? 'fill-[#FFB800] text-[#FFB800]'
                            : 'text-slate-200'
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-sm font-semibold text-slate-600">
                {RATING_LABELS[rating]}
              </p>
              <textarea
                rows={2}
                maxLength={400}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Un petit mot pour les voisins (optionnel)..."
                className="w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-4 py-2.5 text-sm text-[#10243E] placeholder:text-slate-400 focus:border-[#0B7A3E] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => onReleasePayment(booking.id, rating, comment.trim())}
              className="flex min-h-[54px] w-full items-center justify-center rounded-2xl bg-[#0B7A3E] px-6 text-base font-extrabold text-white shadow-lg shadow-[#0B7A3E]/25 transition hover:bg-[#096432] active:scale-[0.98]"
            >
              {ui.confirmReleaseBtn}
            </button>

            <button
              type="button"
              onClick={() => setShowIssueSheet(true)}
              className="flex min-h-[48px] w-full items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 text-sm font-bold text-[#10243E] transition hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700"
            >
              {ui.reportIssueBtn}
            </button>
          </div>
        )}

        {booking.status === 'libere' && (
          <div className="mt-5 space-y-4">
            <div className="flex items-start gap-3 rounded-2xl border border-[#16B364]/35 bg-[#EEF9F3] p-4">
              <ShieldCheck size={24} className="mt-0.5 shrink-0 text-[#0B7A3E]" />
              <div>
                <p className="font-display text-base font-extrabold text-[#0B7A3E] tabular-nums">
                  {formatFc(booking.amountFc)} libérés
                </p>
                <p className="mt-0.5 text-sm text-slate-700">
                  à {fundi.name} par {provider.name}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                  Reçu {booking.receiptRef} envoyé par SMS au {maskPhoneNumber(booking.phone)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onNewService}
              className="flex min-h-[52px] w-full items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 text-sm font-extrabold text-[#10243E] transition hover:border-[#0B7A3E]/40 hover:bg-[#F4F7F5]"
            >
              Faire un autre service
            </button>
          </div>
        )}

        {booking.status === 'litige' && (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              <p className="font-bold">Motif : {booking.issueReason}</p>
              {booking.issueNote && (
                <p className="mt-1 text-amber-900">{booking.issueNote}</p>
              )}
              <p className="mt-2 text-xs text-amber-800">
                Aucun franc n’a été envoyé au fundi. Remboursement garanti si le travail n’est pas conforme.
              </p>
            </div>
            <button
              type="button"
              onClick={onNewService}
              className="flex min-h-[50px] w-full items-center justify-center rounded-2xl bg-[#10243E] px-5 text-sm font-bold text-white"
            >
              Retour à l’accueil
            </button>
          </div>
        )}
      </section>

      {/* Report Issue Sheet */}
      {showIssueSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setShowIssueSheet(false)}
        >
          <form
            onSubmit={handleIssueSubmit}
            className="w-full max-w-md space-y-4 rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#10243E]">
                  Signaler un problème
                </h2>
                <p className="text-xs text-slate-600">
                  Votre argent reste bloqué le temps de la vérification.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIssueSheet(false)}
                aria-label="Fermer"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {ISSUE_REASONS.map((reason) => {
                const active = issueReason === reason;
                return (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setIssueReason(reason)}
                    className={`min-h-[38px] rounded-xl px-3 text-xs font-bold transition ${
                      active
                        ? 'bg-[#10243E] text-white'
                        : 'bg-[#F4F7F5] text-[#10243E] hover:bg-slate-200'
                    }`}
                  >
                    {reason}
                  </button>
                );
              })}
            </div>

            <textarea
              rows={3}
              maxLength={400}
              value={issueNote}
              onChange={(e) => setIssueNote(e.target.value)}
              placeholder="Expliquez brièvement le souci..."
              className="w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-4 py-3 text-sm text-[#10243E] placeholder:text-slate-400 focus:border-[#0B7A3E] focus:bg-white focus:outline-none"
            />

            <button
              type="submit"
              className="flex min-h-[50px] w-full items-center justify-center rounded-2xl bg-rose-600 px-5 text-sm font-extrabold text-white transition hover:bg-rose-700"
            >
              Bloquer le paiement et signaler
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
