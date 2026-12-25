import {useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {DRC_PROVINCES, getProvinceInfo} from '../data/drcProvinces';
import {
  PAYMENT_PROVIDERS,
  formatFc,
  getProviderById,
} from '../data/tumainiData';
import {t} from '../i18n/translations';
import {computeRefundBreakdown, sanitizeText, validateDrcPhone} from '../utils/validation';
import type {
  AppLanguage,
  Fundi,
  PaymentProvider,
  Province,
  Quartier,
  ServicePackage,
} from '../types/tumaini';
import {FundiAvatar} from './BrandMark';

interface PaymentScreenProps {
  fundi: Fundi;
  language: AppLanguage;
  initialPackage?: ServicePackage;
  defaultProvince: Province;
  defaultQuartier: Quartier;
  defaultPhone: string;
  onBack: () => void;
  onConfirmBooking: (params: {
    fundi: Fundi;
    taskTitle: string;
    province: Province;
    quartier: Quartier;
    amountFc: number;
    provider: PaymentProvider;
    phone: string;
  }) => void;
}

export function PaymentScreen({
  fundi,
  language,
  initialPackage,
  defaultProvince,
  defaultQuartier,
  defaultPhone,
  onBack,
  onConfirmBooking,
}: PaymentScreenProps) {
  const ui = t(language);
  const pkg = initialPackage ?? fundi.packages[0];
  const [selectedTask, setSelectedTask] = useState(
    pkg?.title ?? `Intervention ${fundi.specialty}`,
  );
  const [amountFc, setAmountFc] = useState(pkg?.priceFc ?? fundi.startingPriceFc);
  const [province, setProvince] = useState<Province>(fundi.province || defaultProvince);
  const [quartier, setQuartier] = useState<Quartier>(defaultQuartier || fundi.quartier);
  const [provider, setProvider] = useState<PaymentProvider>('mpesa');
  const [phone, setPhone] = useState(defaultPhone);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const activeProvider = getProviderById(provider);
  const provinceInfo = getProvinceInfo(province);
  const refundExample = computeRefundBreakdown(amountFc);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const check = validateDrcPhone(phone);
    if (!check.valid) {
      setErrorMsg(
        'Entrez un numéro Mobile Money RDC valide (ex. +243 812 345 678 ou 097 123 4567).',
      );
      return;
    }

    const matchedPkg = fundi.packages.find((p) => p.title === selectedTask);
    const verifiedPrice = matchedPkg ? matchedPkg.priceFc : fundi.startingPriceFc;
    const cleanQuartier =
      sanitizeText(quartier, 60) || provinceInfo.communes[0] || 'Centre-Ville';

    setErrorMsg(null);
    setProcessing(true);
    window.setTimeout(() => {
      onConfirmBooking({
        fundi,
        taskTitle: matchedPkg?.title ?? selectedTask,
        province,
        quartier: cleanQuartier,
        amountFc: verifiedPrice,
        provider,
        phone: check.normalized,
      });
    }, 650);
  }

  return (
    <form onSubmit={handleSubmit} className="animate-screen-in mx-auto max-w-4xl space-y-5 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Retour"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200/80 bg-white text-[#10243E] shadow-xs transition hover:border-[#0B7A3E]/40 active:scale-95"
        >
          <ArrowLeft size={20} />
        </button>

        <h1 className="font-display text-xl font-extrabold text-[#10243E]">
          {ui.paymentTitle}
        </h1>

        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E8F6EE] text-[#0B7A3E]"
          aria-hidden="true"
        >
          <Lock size={19} />
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Left: Summary & Escrow explanation */}
        <div className="space-y-4 lg:col-span-6">
          {/* Job Summary */}
          <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <FundiAvatar fundi={fundi} sizeClass="h-14 w-14" roundedClass="rounded-2xl" />
                <div className="min-w-0">
                  <h2 className="truncate font-display text-base font-extrabold text-[#10243E]">
                    {fundi.name}
                  </h2>
                  <p className="text-sm text-slate-600">{fundi.specialty}</p>
                </div>
              </div>
              <p className="shrink-0 font-display text-xl font-extrabold text-[#10243E] tabular-nums">
                {formatFc(amountFc)}
              </p>
            </div>

            <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
              <div>
                <label className="text-xs font-semibold text-slate-500">
                  Intervention choisie
                </label>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {fundi.packages.map((item) => {
                    const active = item.title === selectedTask;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSelectedTask(item.title);
                          setAmountFc(item.priceFc);
                        }}
                        className={`min-h-[38px] rounded-xl px-3 py-1.5 text-left text-xs font-bold transition ${
                          active
                            ? 'bg-[#10243E] text-white'
                            : 'bg-[#F4F7F5] text-[#10243E] hover:bg-slate-200/70'
                        }`}
                      >
                        {item.title} · <span className="tabular-nums">{formatFc(item.priceFc)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="space-y-1">
                  <label
                    htmlFor="pay-province"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500"
                  >
                    <MapPin size={13} className="text-[#0B7A3E]" />
                    Province (26 RDC)
                  </label>
                  <select
                    id="pay-province"
                    value={province}
                    onChange={(e) => {
                      const nextProv = e.target.value as Province;
                      setProvince(nextProv);
                      setQuartier(getProvinceInfo(nextProv).communes[0] ?? 'Centre-Ville');
                    }}
                    className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-[#F4F7F5] px-3 text-sm font-bold text-[#10243E]"
                  >
                    {DRC_PROVINCES.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="pay-quartier"
                    className="text-xs font-semibold text-slate-500"
                  >
                    Territoire / Commune / Quartier
                  </label>
                  <input
                    id="pay-quartier"
                    list="pay-quartiers-list"
                    type="text"
                    maxLength={60}
                    value={quartier}
                    onChange={(e) => setQuartier(e.target.value)}
                    className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-[#F4F7F5] px-3 text-sm font-bold text-[#10243E]"
                  />
                  <datalist id="pay-quartiers-list">
                    {provinceInfo.communes.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>
              </div>
            </div>
          </section>

          {/* Escrow Protection Box */}
          <section className="rounded-3xl border border-[#FFB800]/45 bg-gradient-to-b from-[#FFF8E1] to-[#FFFDF5] p-5 text-center shadow-xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FFB800] text-white shadow-md shadow-[#FFB800]/35">
              <Lock size={26} />
            </div>

            <h2 className="mt-3 font-display text-lg font-extrabold text-[#10243E]">
              {ui.escrowTitle}
            </h2>
            <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-slate-700">
              {ui.escrowDesc}
            </p>

            {/* 3-Step Visual Escrow Flow */}
            <div className="mt-5 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-1.5 text-xs">
              <div className="flex flex-col items-center gap-1.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8F6EE] text-[#0B7A3E]">
                  <Lock size={17} />
                </span>
                <span className="font-bold text-[#10243E]">Vous</span>
              </div>

              <ArrowRight size={15} className="text-slate-400" aria-hidden="true" />

              <div className="flex flex-col items-center gap-1.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8F6EE] text-[#0B7A3E]">
                  <ShieldCheck size={18} />
                </span>
                <span className="font-bold text-[#10243E]">TUMAINI</span>
                <span className="-mt-1 text-[10px] text-slate-500">(séquestre)</span>
              </div>

              <ArrowRight size={15} className="text-slate-400" aria-hidden="true" />

              <div className="flex flex-col items-center gap-1.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8F6EE] text-[#0B7A3E]">
                  <UserCheck size={17} />
                </span>
                <span className="font-bold text-[#10243E]">Fundi</span>
                <span className="-mt-1 text-[10px] text-slate-500">(après accord)</span>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-[#FFB800]/35 bg-white/80 p-3 text-left text-xs leading-relaxed text-slate-700">
              <p className="font-bold text-[#10243E]">
                Condition de remboursement sécurisé (frais 1 %)
              </p>
              <p className="mt-0.5">
                Si le travail n’est pas terminé comme convenu, un remboursement demande l’<strong>accord des deux parties</strong> (le fundi peut fournir une preuve en cas de contestation). En cas de remboursement, TUMAINI retient automatiquement <strong>1 %</strong> de frais de sécurité (<span className="tabular-nums font-semibold">{formatFc(refundExample.platformFeeFc)}</span> sur <span className="tabular-nums font-semibold">{formatFc(amountFc)}</span>) et vous rembourse <strong className="tabular-nums">{formatFc(refundExample.refundAmountFc)}</strong>.
              </p>
            </div>
          </section>
        </div>

        {/* Right: Mobile Money Provider Selection & Submit */}
        <section className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-6">
          <div>
            <h2 className="font-display text-base font-extrabold text-[#10243E]">
              Payer avec Mobile Money / Wallet
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Choisissez votre opérateur en RDC (5 options)
            </p>
          </div>

          <div className="space-y-2.5">
            {PAYMENT_PROVIDERS.map((item) => {
              const selected = provider === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setProvider(item.id)}
                  className={`flex min-h-[64px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                    selected
                      ? 'border-[#0B7A3E] bg-[#EEF9F3] ring-1 ring-[#0B7A3E]'
                      : 'border-slate-200 bg-white hover:border-[#0B7A3E]/40'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-lg font-extrabold text-white shadow-xs"
                      style={{backgroundColor: item.color}}
                    >
                      {item.shortCode}
                    </span>
                    <div>
                      <p className="font-display text-base font-bold text-[#10243E]">
                        {item.name}
                      </p>
                      <p className="text-xs text-slate-500">{item.tagline}</p>
                    </div>
                  </div>
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                      selected
                        ? 'border-[#0B7A3E] bg-[#0B7A3E] text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {selected && <CheckCircle2 size={14} />}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5 pt-1">
            <label
              htmlFor="mm-phone"
              className="block text-sm font-bold text-[#10243E]"
            >
              Votre numéro {activeProvider.name}
            </label>
            <input
              id="mm-phone"
              type="tel"
              maxLength={20}
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+243 8XX XXX XXX"
              className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-4 text-base font-semibold text-[#10243E] tabular-nums placeholder:text-slate-400 focus:border-[#0B7A3E] focus:bg-white focus:outline-none"
            />
            <p className="text-xs text-slate-500">
              Préfixes conseillés : {activeProvider.prefixHint}
            </p>
          </div>

          {errorMsg && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm font-semibold text-rose-700">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={processing}
            className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0B7A3E] px-6 text-base font-extrabold text-white shadow-lg shadow-[#0B7A3E]/25 transition hover:bg-[#096432] active:scale-[0.98] disabled:opacity-70"
          >
            {processing ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Blocage en cours...
              </>
            ) : (
              <>
                <Lock size={19} />
                <span className="tabular-nums">Bloquer {formatFc(amountFc)}</span>
              </>
            )}
          </button>

          <p className="text-center text-xs font-medium text-slate-500">
            Mode aperçu : aucun vrai débit tant que les passerelles officielles (M-Pesa, Airtel Money, Orange Money, Afrimoney, IllicoCash) ne sont pas connectées côté serveur.
          </p>
        </section>
      </div>
    </form>
  );
}
