import {useState} from 'react';
import {
  BrickWall,
  Droplets,
  Hammer,
  MoreHorizontal,
  PaintRoller,
  Sparkles,
  Sprout,
  Zap,
} from 'lucide-react';
import type {Fundi, ServiceId} from '../types/tumaini';

export function TumainiLogoMark({size = 40}: {size?: number}) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#16B364] to-[#0B7A3E] shadow-sm shadow-[#0B7A3E]/25"
      style={{width: size, height: size}}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 48 48"
        width={Math.round(size * 0.72)}
        height={Math.round(size * 0.72)}
        fill="none"
      >
        <path
          d="M11.5 22.8c-1.8-.9-3.9.4-3.7 2.4.7 6.8 5.2 14.3 13 15.6 6.7 1.1 13.7-2.6 17.5-9.2l4.8-8.3c.9-1.6.3-3.6-1.3-4.4-1.5-.8-3.4-.2-4.2 1.3l-2.6 4.5a.8.8 0 0 1-1.4-.7l4.4-11c.6-1.6-.1-3.5-1.7-4.1-1.6-.6-3.4.1-4.1 1.7l-3.8 9.2a.8.8 0 0 1-1.5-.5l2.7-11.2c.4-1.7-.6-3.4-2.3-3.8-1.7-.4-3.4.7-3.8 2.4l-2.9 11.4c-.3 1.2-1.8 1.5-2.6.6l-3.5-3.8a3.1 3.1 0 0 0-2.9-.9Z"
          fill="#FFC928"
        />
        <path
          d="M19.8 27.6c1.5-1.4 3.8-1.4 5.2.1l.4.4.5-.4c1.4-1.3 3.7-1.2 5 .3 1.2 1.4 1.1 3.5-.3 4.8l-5.2 4.7-5.5-5c-1.4-1.3-1.4-3.5-.1-4.9Z"
          fill="#0B7A3E"
        />
      </svg>
    </span>
  );
}

export function ServiceIcon({
  serviceId,
  color,
  size = 24,
}: {
  serviceId: ServiceId;
  color: string;
  size?: number;
}) {
  const props = {size, color, strokeWidth: 2.2};
  switch (serviceId) {
    case 'electricite':
      return <Zap {...props} fill={color} fillOpacity={0.2} />;
    case 'plomberie':
      return <Droplets {...props} fill={color} fillOpacity={0.18} />;
    case 'maconnerie':
      return <BrickWall {...props} />;
    case 'peinture':
      return <PaintRoller {...props} />;
    case 'menage':
      return <Sparkles {...props} />;
    case 'jardinage':
      return <Sprout {...props} />;
    case 'menuiserie':
      return <Hammer {...props} />;
    default:
      return <MoreHorizontal {...props} />;
  }
}

export function FundiAvatar({
  fundi,
  sizeClass = 'h-14 w-14',
  roundedClass = 'rounded-2xl',
  textClass = 'text-base',
}: {
  fundi: Pick<Fundi, 'name' | 'photo' | 'avatarBg' | 'initials'>;
  sizeClass?: string;
  roundedClass?: string;
  textClass?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (fundi.photo && !failed) {
    return (
      <img
        src={fundi.photo}
        alt={fundi.name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${sizeClass} ${roundedClass} shrink-0 object-cover object-top bg-slate-200`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} ${roundedClass} ${textClass} flex shrink-0 items-center justify-center font-display font-bold text-white shadow-inner`}
      style={{backgroundColor: fundi.avatarBg}}
      aria-label={fundi.name}
    >
      {fundi.initials}
    </div>
  );
}
