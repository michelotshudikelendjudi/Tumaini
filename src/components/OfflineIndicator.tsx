import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-36 left-4 z-40 mx-auto flex max-w-md items-center justify-center gap-2 rounded-2xl bg-[#10243E] px-4 py-2.5 text-xs font-semibold text-white shadow-lg lg:right-auto lg:bottom-4 lg:left-1/2 lg:-translate-x-1/2"
    >
      <WifiOff size={15} className="shrink-0 text-[#FFB800]" />
      <span>Mode hors ligne — données en cache affichées.</span>
    </div>
  );
}
