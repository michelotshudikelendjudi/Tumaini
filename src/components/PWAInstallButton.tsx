import {useState} from 'react';
import {Download, PlusSquare, Share, Smartphone, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
}

export function PWAInstallButton({variant = 'header'}: PWAInstallButtonProps) {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showAndroidGuide, setShowAndroidGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    if (isIOS) {
      setShowIOSGuide(true);
      return;
    }
    if (variant === 'card') {
      setShowAndroidGuide(true);
    }
  };

  if (variant === 'header' && !isInstallable && !isIOS) {
    return null;
  }

  return (
    <>
      {variant === 'header' ? (
        <button
          type="button"
          onClick={() => void handleClick()}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#0B7A3E]/25 bg-[#EEF9F3] px-3 py-2 text-xs font-bold text-[#0B7A3E] transition hover:bg-[#DCF3E6]"
        >
          <Download size={14} />
          Installer
        </button>
      ) : (
        <section className="rounded-3xl border border-[#0B7A3E]/20 bg-white p-5 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EEF9F3] text-[#0B7A3E]">
              <Smartphone size={22} />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <h2 className="font-display text-base font-extrabold text-[#10243E]">
                Installer TUMAINI sur votre téléphone
              </h2>
              <p className="text-xs leading-relaxed text-slate-600">
                Fonctionne sur Android et iPhone comme une vraie application : accès rapide depuis l’écran d’accueil et mode hors ligne.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleClick()}
            className="mt-4 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0B7A3E] px-4 text-sm font-extrabold text-white transition hover:bg-[#096432] active:scale-[0.98]"
          >
            <Download size={17} />
            {isInstallable
              ? 'Installer l’application maintenant'
              : isIOS
                ? 'Installer sur iPhone / iPad'
                : 'Voir comment installer (Android / iOS)'}
          </button>
        </section>
      )}

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Installer TUMAINI sur iPhone ou iPad"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Fermer"
              onClick={() => setShowIOSGuide(false)}
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-[#10243E]"
            >
              <X size={18} />
            </button>
            <h3 className="font-display text-lg font-extrabold text-[#10243E]">
              Installer sur iPhone / iPad
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Suivez ces 2 étapes simples dans Safari pour ajouter TUMAINI à votre écran d’accueil :
            </p>
            <ol className="mt-4 space-y-3 text-sm text-[#10243E]">
              <li className="flex items-center gap-3 rounded-2xl bg-[#F4F7F5] p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#0B7A3E] shadow-xs">
                  <Share size={18} />
                </span>
                <span>
                  1. Touchez le bouton <strong>Partager</strong> en bas de Safari.
                </span>
              </li>
              <li className="flex items-center gap-3 rounded-2xl bg-[#F4F7F5] p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#0B7A3E] shadow-xs">
                  <PlusSquare size={18} />
                </span>
                <span>
                  2. Choisissez <strong>Sur l’écran d’accueil</strong> puis <strong>Ajouter</strong>.
                </span>
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 flex min-h-[46px] w-full items-center justify-center rounded-2xl bg-[#10243E] text-sm font-bold text-white transition hover:bg-[#193458]"
            >
              J’ai compris
            </button>
          </div>
        </div>
      )}

      {showAndroidGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Installer TUMAINI sur Android ou iOS"
          onClick={() => setShowAndroidGuide(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Fermer"
              onClick={() => setShowAndroidGuide(false)}
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-[#10243E]"
            >
              <X size={18} />
            </button>
            <h3 className="font-display text-lg font-extrabold text-[#10243E]">
              Installer TUMAINI
            </h3>
            <div className="mt-3 space-y-3 text-sm text-slate-700">
              <div className="rounded-2xl bg-[#F4F7F5] p-3.5">
                <p className="font-bold text-[#10243E]">Android (Chrome / Edge)</p>
                <p className="mt-1 text-xs leading-relaxed">
                  Ouvrez le menu <strong>⋮</strong> du navigateur puis touchez{' '}
                  <strong>Installer l’application</strong> ou{' '}
                  <strong>Ajouter à l’écran d’accueil</strong>.
                </p>
              </div>
              <div className="rounded-2xl bg-[#F4F7F5] p-3.5">
                <p className="font-bold text-[#10243E]">iPhone / iPad (Safari)</p>
                <p className="mt-1 text-xs leading-relaxed">
                  Touchez <strong>Partager</strong> puis{' '}
                  <strong>Sur l’écran d’accueil</strong>.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowAndroidGuide(false)}
              className="mt-5 flex min-h-[46px] w-full items-center justify-center rounded-2xl bg-[#10243E] text-sm font-bold text-white transition hover:bg-[#193458]"
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </>
  );
}
