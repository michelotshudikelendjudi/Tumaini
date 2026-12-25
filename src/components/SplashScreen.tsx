import {useEffect, useState} from 'react';
import {TumainiLogoMark} from './BrandMark';

interface SplashScreenProps {
  onFinish?: () => void;
  durationMs?: number;
}

export function SplashScreen({onFinish, durationMs = 3000}: SplashScreenProps) {
  const [fadingOut, setFadingOut] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const fadeDelay = Math.max(400, durationMs - 380);
    const fadeTimer = window.setTimeout(() => {
      setFadingOut(true);
    }, fadeDelay);
    const endTimer = window.setTimeout(() => {
      setDone(true);
      onFinish?.();
    }, durationMs);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(endTimer);
    };
  }, [durationMs, onFinish]);

  if (done) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Ouverture de TUMAINI"
      onClick={() => {
        setFadingOut(true);
        window.setTimeout(() => {
          setDone(true);
          onFinish?.();
        }, 220);
      }}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-[#0B7A3E] via-[#0F8A47] to-[#10243E] px-6 text-white transition-opacity duration-350 select-none ${
        fadingOut ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative flex items-center justify-center">
        <span
          aria-hidden="true"
          className="animate-splash-ring absolute h-28 w-28 rounded-[2rem] border-2 border-white/40"
        />
        <span
          aria-hidden="true"
          className="animate-splash-ring absolute h-28 w-28 rounded-[2rem] border border-[#FFB800]/55"
          style={{animationDelay: '0.55s'}}
        />
        <div className="animate-splash-logo relative rounded-[2rem] bg-white/10 p-2 shadow-2xl ring-1 ring-white/25 backdrop-blur-sm">
          <TumainiLogoMark size={84} />
        </div>
      </div>

      <h1 className="animate-splash-text mt-7 font-display text-4xl font-extrabold tracking-tight text-white">
        TUMAINI
      </h1>
      <p className="animate-splash-subtext mt-2 max-w-xs text-center text-sm font-medium text-white/85">
        Services de confiance vérifiés · 26 provinces de la RDC
      </p>

      <div
        aria-hidden="true"
        className="mt-8 h-1 w-40 overflow-hidden rounded-full bg-white/20"
      >
        <div className="animate-splash-progress h-full w-full rounded-full bg-[#FFB800]" />
      </div>
    </div>
  );
}
