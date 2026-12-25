import {ClipboardList, Home, Mic, Search, User} from 'lucide-react';
import {t} from '../i18n/translations';
import type {AppLanguage, ScreenId} from '../types/tumaini';
import {TumainiLogoMark} from './BrandMark';
import {PWAInstallButton} from './PWAInstallButton';

interface NavigationProps {
  currentScreen: ScreenId;
  activeRequestsCount: number;
  language: AppLanguage;
  onNavigate: (screen: ScreenId) => void;
}

export function DesktopTopBar({
  currentScreen,
  activeRequestsCount,
  language,
  onNavigate,
}: NavigationProps) {
  const ui = t(language);
  const navItems: Array<{id: ScreenId; label: string; active: boolean}> = [
    {id: 'home', label: ui.navHome, active: currentScreen === 'home'},
    {
      id: 'list',
      label: ui.navSearch,
      active: currentScreen === 'list' || currentScreen === 'profile',
    },
    {
      id: 'requests',
      label: activeRequestsCount > 0 ? `${ui.navRequests} (${activeRequestsCount})` : ui.navRequests,
      active:
        currentScreen === 'requests' ||
        currentScreen === 'payment' ||
        currentScreen === 'completion',
    },
    {id: 'account', label: ui.navProfile, active: currentScreen === 'account'},
  ];

  return (
    <header className="sticky top-0 z-40 hidden border-b border-slate-200/80 bg-white/95 backdrop-blur-md lg:block">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-left"
        >
          <TumainiLogoMark size={34} />
          <span className="font-display text-xl font-extrabold tracking-tight text-[#10243E]">
            TUMAINI
          </span>
        </button>

        <nav className="flex items-center gap-7" aria-label="Navigation principale">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative shrink-0 whitespace-nowrap py-2 text-sm font-semibold transition-colors ${
                item.active
                  ? 'text-[#0B7A3E]'
                  : 'text-slate-600 hover:text-[#10243E]'
              }`}
            >
              {item.label}
              {item.active && (
                <span className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-[#0B7A3E]" />
              )}
            </button>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <PWAInstallButton variant="header" />
          <button
            type="button"
            onClick={() => onNavigate('voice')}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-[#0B7A3E] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#0B7A3E]/20 transition hover:bg-[#096432] active:scale-[0.98]"
          >
            <Mic size={16} />
            {ui.voiceTitle}
          </button>
        </div>
      </div>
    </header>
  );
}

export function MobileBottomNav({
  currentScreen,
  activeRequestsCount,
  language,
  onNavigate,
}: NavigationProps) {
  const ui = t(language);
  const isHome = currentScreen === 'home';
  const isSearch = currentScreen === 'list' || currentScreen === 'profile';
  const isRequests =
    currentScreen === 'requests' ||
    currentScreen === 'payment' ||
    currentScreen === 'completion';
  const isAccount = currentScreen === 'account';

  return (
    <nav
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-slate-200/90 bg-white/95 backdrop-blur-md pb-safe lg:hidden"
      aria-label="Navigation mobile"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-2">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors ${
            isHome ? 'text-[#0B7A3E]' : 'text-slate-500 hover:text-[#10243E]'
          }`}
          aria-current={isHome ? 'page' : undefined}
        >
          <Home size={21} strokeWidth={isHome ? 2.5 : 2} />
          <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
            {ui.navHome}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('list')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors ${
            isSearch ? 'text-[#0B7A3E]' : 'text-slate-500 hover:text-[#10243E]'
          }`}
          aria-current={isSearch ? 'page' : undefined}
        >
          <Search size={21} strokeWidth={isSearch ? 2.5 : 2} />
          <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
            {ui.navSearch}
          </span>
        </button>

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={() => onNavigate('voice')}
            aria-label={ui.voiceTitle}
            className={`-mt-6 flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-[#16B364] to-[#0B7A3E] text-white shadow-lg shadow-[#0B7A3E]/30 transition active:scale-95 ${
              currentScreen === 'voice' ? 'ring-2 ring-[#FFB800] ring-offset-2' : ''
            }`}
          >
            <svg viewBox="0 0 48 48" width="28" height="28" fill="none" aria-hidden="true">
              <path
                d="M11.5 22.8c-1.8-.9-3.9.4-3.7 2.4.7 6.8 5.2 14.3 13 15.6 6.7 1.1 13.7-2.6 17.5-9.2l4.8-8.3c.9-1.6.3-3.6-1.3-4.4-1.5-.8-3.4-.2-4.2 1.3l-2.6 4.5a.8.8 0 0 1-1.4-.7l4.4-11c.6-1.6-.1-3.5-1.7-4.1-1.6-.6-3.4.1-4.1 1.7l-3.8 9.2a.8.8 0 0 1-1.5-.5l2.7-11.2c.4-1.7-.6-3.4-2.3-3.8-1.7-.4-3.4.7-3.8 2.4l-2.9 11.4c-.3 1.2-1.8 1.5-2.6.6l-3.5-3.8a3.1 3.1 0 0 0-2.9-.9Z"
                fill="#FFFFFF"
              />
              <path
                d="M19.8 27.6c1.5-1.4 3.8-1.4 5.2.1l.4.4.5-.4c1.4-1.3 3.7-1.2 5 .3 1.2 1.4 1.1 3.5-.3 4.8l-5.2 4.7-5.5-5c-1.4-1.3-1.4-3.5-.1-4.9Z"
                fill="#FFB800"
              />
            </svg>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('requests')}
          className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors ${
            isRequests ? 'text-[#0B7A3E]' : 'text-slate-500 hover:text-[#10243E]'
          }`}
          aria-current={isRequests ? 'page' : undefined}
        >
          <span className="relative">
            <ClipboardList size={21} strokeWidth={isRequests ? 2.5 : 2} />
            {activeRequestsCount > 0 && (
              <span className="absolute -top-1 -right-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FFB800] px-1 text-[10px] font-bold text-[#10243E] tabular-nums">
                {activeRequestsCount}
              </span>
            )}
          </span>
          <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
            {ui.navRequests}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('account')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors ${
            isAccount ? 'text-[#0B7A3E]' : 'text-slate-500 hover:text-[#10243E]'
          }`}
          aria-current={isAccount ? 'page' : undefined}
        >
          <User size={21} strokeWidth={isAccount ? 2.5 : 2} />
          <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
            {ui.navProfile}
          </span>
        </button>
      </div>
    </nav>
  );
}
