import { useState, useRef, useEffect } from 'react';
import {
  Check,
  Cloud,
  HardDrive,
  History,
  LogOut,
  Menu,
  Moon,
  Palette,
  PhoneCall,
  ShieldCheck,
  Sun,
  User,
  X,
} from 'lucide-react';
import { DownloadWindowsButton } from './DownloadWindowsButton';
import type { PageId, UserProfile } from '../types/cyberaware';
import type { BgOption, ThemeMode, ThemeState } from '../services/theme';
import { isSupabaseConfigured } from '../services/supabaseClient';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  theme: ThemeState;
  onThemeChange: (theme: ThemeState) => void;
  user: UserProfile | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

const BASE_NAV_LINKS: { id: PageId; label: string }[] = [
  { id: 'threats', label: 'Threats' },
  { id: 'analyser', label: 'Message Check' },
  { id: 'url-checker', label: 'URL Check' },
  { id: 'quiz', label: 'Safety Quiz' },
  { id: 'about', label: 'About' },
];

const THEME_OPTIONS: Array<{
  id: string;
  name: string;
  desc: string;
  mode: ThemeMode;
  bgOption: BgOption;
  swatch: string;
  border: string;
}> = [
  {
    id: 'light-slate',
    name: 'Clean Studio',
    desc: 'Crisp slate & white surface',
    mode: 'light',
    bgOption: 'slate',
    swatch: '#F8FAFC',
    border: '#CBD5E1',
  },
  {
    id: 'light-warm',
    name: 'Warm Paper',
    desc: 'Comfortable editorial cream',
    mode: 'light',
    bgOption: 'warm',
    swatch: '#FAF8F5',
    border: '#D4C8B5',
  },
  {
    id: 'dark-obsidian',
    name: 'Midnight Obsidian',
    desc: 'Rich deep slate dark',
    mode: 'dark',
    bgOption: 'slate',
    swatch: '#0B0F17',
    border: '#334155',
  },
  {
    id: 'dark-navy',
    name: 'Cyber Navy',
    desc: 'Deep oceanic security tint',
    mode: 'dark',
    bgOption: 'navy',
    swatch: '#060B14',
    border: '#22385C',
  },
  {
    id: 'dark-oled',
    name: 'OLED Pure Black',
    desc: 'True zero-light black',
    mode: 'dark',
    bgOption: 'oled',
    swatch: '#000000',
    border: '#333333',
  },
];

export function Navbar({
  activePage,
  onNavigate,
  theme,
  onThemeChange,
  user,
  onOpenAuth,
  onSignOut,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const paletteRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const navLinks = user
    ? [...BASE_NAV_LINKS, { id: 'history' as PageId, label: 'History' }]
    : BASE_NAV_LINKS;

  const handleNav = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
    setProfileOpen(false);
  };

  const toggleMode = () => {
    const nextMode: ThemeMode = theme.mode === 'dark' ? 'light' : 'dark';
    onThemeChange({
      mode: nextMode,
      bgOption: theme.bgOption,
    });
  };

  const handleSelectOption = (mode: ThemeMode, bgOption: BgOption) => {
    onThemeChange({ mode, bgOption });
    setPaletteOpen(false);
  };

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        paletteRef.current &&
        !paletteRef.current.contains(e.target as Node)
      ) {
        setPaletteOpen(false);
      }
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    if (paletteOpen || profileOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [paletteOpen, profileOpen]);

  return (
    <header className="sticky top-0 z-40 h-16 w-full border-b border-[#212B38] bg-[#090C10]/95 backdrop-blur-md transition-colors duration-200">
      <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between gap-2 sm:gap-3 px-3 sm:px-4 md:px-6 lg:px-6 xl:px-8">
        {/* Brand Wordmark & Academic Tag */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="group inline-flex shrink-0 items-center gap-2.5 sm:gap-3 whitespace-nowrap text-left transition-transform duration-150 active:scale-95"
          aria-label="CyberAware Home"
        >
          <span className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-500 transition-colors group-hover:bg-emerald-500/20 group-hover:border-emerald-500/60 shadow-xs shrink-0">
            <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col">
            <span className="font-display text-[15px] sm:text-[17px] font-bold tracking-tight text-[#EEF2F6] transition-colors group-hover:text-emerald-500">
              CyberAware
            </span>
            <span className="hidden text-[10px] font-medium tracking-wider uppercase text-[#8B98AA] sm:block">
              DSCE Security Lab
            </span>
          </div>
        </button>

        {/* Primary Desktop Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-2.5 xl:gap-3.5 2xl:gap-5 xl:flex"
        >
          {navLinks.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative shrink-0 whitespace-nowrap py-1.5 text-xs xl:text-[13px] 2xl:text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? 'text-[#EEF2F6]'
                    : 'text-[#9AA7B8] hover:text-[#EEF2F6]'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  {item.id === 'history' && (
                    <History className="h-3.5 w-3.5 text-emerald-400" />
                  )}
                  {item.label}
                </span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-[19px] h-[2px] transition-all duration-150 ${
                    isActive
                      ? 'bg-emerald-500 opacity-100 scale-x-100'
                      : 'bg-transparent opacity-0 scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Action Controls: Download Windows App + Auth + Theme + Mobile Menu + Emergency */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:gap-2.5">
          {/* Download CyberAware for Windows Button (Visible only on Website, hidden in Desktop App) */}
          <DownloadWindowsButton variant="navbar" />

          {/* Sign In button or Profile Pill */}
          {user ? (
            <div className="relative shrink-0" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                className="inline-flex h-8 sm:h-9 items-center gap-1.5 sm:gap-2 rounded-lg border border-[#212B38] bg-[#10151C] px-2 sm:px-2.5 text-xs font-semibold text-[#EEF2F6] shadow-xs transition-all hover:border-emerald-500/50 hover:bg-[#161D26] active:scale-95"
                aria-label="User account menu"
                aria-expanded={profileOpen}
              >
                <span className="relative flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-[10px] font-bold text-emerald-400">
                  {user.name[0]}
                  {isSupabaseConfigured() && (
                    <span
                      className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[#10151C]"
                      title="Cloud Synchronized"
                    />
                  )}
                </span>
                <span className="max-w-[70px] sm:max-w-[90px] xl:max-w-[110px] truncate hidden sm:inline">
                  {user.name.split(' ')[0]}
                </span>
              </button>

              {/* Profile Dropdown */}
              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-[#2F3D4F] bg-[#10151C] p-2 shadow-2xl backdrop-blur-xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="border-b border-[#212B38] px-3 py-2.5">
                    <p className="text-xs font-bold text-[#EEF2F6] truncate">
                      {user.name}
                    </p>
                    <p className="text-[11px] text-[#8B98AA] truncate">
                      {user.email}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span className="inline-block rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 capitalize">
                        {user.role || 'Citizen'} Account
                      </span>
                      {isSupabaseConfigured() ? (
                        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                          <Cloud className="h-2.5 w-2.5" />
                          <span>Cloud Sync Active</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#2F3D4F] bg-[#161D26] px-2 py-0.5 text-[10px] font-semibold text-[#8B98AA]">
                          <HardDrive className="h-2.5 w-2.5 text-amber-400" />
                          <span>Local Mode</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-1 space-y-1">
                    <button
                      type="button"
                      onClick={() => handleNav('history')}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#CBD5E1] transition-colors hover:bg-[#161D26] hover:text-[#EEF2F6]"
                    >
                      <History className="h-4 w-4 text-emerald-400" />
                      <span>Security Scan History</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSignOut();
                        setProfileOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden sm:inline-flex h-8 sm:h-9 items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 sm:px-3 text-xs font-semibold text-emerald-500 shadow-xs transition-all hover:bg-emerald-500/20 hover:border-emerald-500/60 active:scale-95 shrink-0"
            >
              <User className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </button>
          )}

          {/* Quick Mode Switcher (Sun / Moon) */}
          <button
            type="button"
            onClick={toggleMode}
            className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-[#212B38] bg-[#10151C] text-[#EEF2F6] shadow-xs transition-all duration-150 hover:border-[#2F3D4F] hover:bg-[#161D26] active:scale-95 shrink-0"
            aria-label={`Switch to ${theme.mode === 'dark' ? 'light' : 'dark'} mode`}
            title={`Current: ${theme.mode === 'dark' ? 'Dark' : 'Light'} Mode. Click to switch.`}
          >
            {theme.mode === 'dark' ? (
              <Sun className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-400 transition-transform duration-200 hover:rotate-45" />
            ) : (
              <Moon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-indigo-500 transition-transform duration-200 hover:-rotate-12" />
            )}
          </button>

          {/* Background Palette Selector Popover */}
          <div className="relative shrink-0 hidden sm:block" ref={paletteRef}>
            <button
              type="button"
              onClick={() => setPaletteOpen((prev) => !prev)}
              className={`inline-flex h-8 sm:h-9 items-center gap-1.5 rounded-lg border border-[#212B38] bg-[#10151C] px-2 sm:px-2.5 text-xs font-medium text-[#EEF2F6] shadow-xs transition-all duration-150 hover:border-[#2F3D4F] hover:bg-[#161D26] active:scale-95 ${
                paletteOpen ? 'border-emerald-500/50 ring-2 ring-emerald-500/20' : ''
              }`}
              aria-label="Background style options"
              title="Change background color and theme style"
              aria-expanded={paletteOpen}
            >
              <Palette className="h-3.5 w-3.5 text-[#9AA7B8]" />
              <span className="hidden md:inline">Theme</span>
            </button>

            {paletteOpen && (
              <div className="absolute right-0 top-full mt-2 w-72 rounded-xl border border-[#2F3D4F] bg-[#10151C] p-2 shadow-2xl backdrop-blur-xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-2.5 py-2 border-b border-[#212B38] mb-1">
                  <p className="text-xs font-semibold text-[#EEF2F6]">
                    Theme &amp; Background
                  </p>
                  <p className="text-[11px] text-[#8B98AA]">
                    Choose your preferred display appearance
                  </p>
                </div>

                <div className="space-y-1">
                  {THEME_OPTIONS.map((opt) => {
                    const isSelected =
                      theme.mode === opt.mode && theme.bgOption === opt.bgOption;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectOption(opt.mode, opt.bgOption)}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                          isSelected
                            ? 'bg-[#161D26] text-[#EEF2F6] font-medium'
                            : 'text-[#9AA7B8] hover:bg-[#141B24] hover:text-[#EEF2F6]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-4 w-4 rounded-full border shadow-xs shrink-0"
                            style={{
                              backgroundColor: opt.swatch,
                              borderColor: opt.border,
                            }}
                          />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span>{opt.name}</span>
                              <span className="text-[10px] text-[#8B98AA] font-normal">
                                ({opt.mode})
                              </span>
                            </div>
                            <p className="text-[10px] text-[#8B98AA] leading-none mt-0.5">
                              {opt.desc}
                            </p>
                          </div>
                        </div>

                        {isSelected && (
                          <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Drawer Toggle (Shown on screens < xl, placed before Emergency button) */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-[#212B38] bg-[#10151C] text-[#EEF2F6] transition-colors hover:border-[#2F3D4F] xl:hidden shrink-0"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            )}
          </button>

          {/* Emergency 1930 Helpline Button (Guaranteed visible at extreme right across all screen sizes) */}
          <button
            type="button"
            onClick={() => handleNav('emergency')}
            className={`inline-flex shrink-0 items-center gap-1.5 sm:gap-2 whitespace-nowrap rounded-lg px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold transition-all duration-150 active:scale-95 ml-0.5 sm:ml-1 ${
              activePage === 'emergency'
                ? 'border border-red-500/60 bg-red-500/20 text-red-300 shadow-sm'
                : 'border border-red-500/35 bg-red-500/10 text-red-300 hover:bg-red-500/20 hover:border-red-500/50'
            }`}
            title="National Cyber Crime Helpline - Call 1930"
          >
            <PhoneCall className="h-3.5 w-3.5 text-red-400 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Emergency 1930</span>
            <span className="sm:hidden">1930</span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-b border-[#212B38] bg-[#090C10] px-4 py-4 shadow-2xl xl:hidden"
        >
          {/* User Profile info in mobile drawer */}
          <div className="mb-3 border-b border-[#212B38] pb-3 px-1">
            {user ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/20 text-xs font-bold text-emerald-400">
                    {user.name[0]}
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#EEF2F6]">{user.name}</p>
                    <p className="text-[10px] text-[#8B98AA]">{user.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSignOut();
                    setMobileOpen(false);
                  }}
                  className="rounded px-2.5 py-1 text-xs font-medium text-red-400 hover:bg-red-500/10"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 py-2.5 text-xs font-semibold text-[#06110D]"
              >
                <User className="h-4 w-4" />
                <span>Sign In / Create Account</span>
              </button>
            )}
          </div>

          {/* Download Windows Desktop App in Mobile Drawer */}
          <div className="mb-3 px-1">
            <DownloadWindowsButton variant="compact" className="w-full justify-center py-2.5 font-semibold text-xs" />
          </div>

          <div className="mx-auto flex max-w-[1240px] flex-col gap-1">
            {[
              { id: 'home' as PageId, label: 'Home' },
              ...navLinks,
              { id: 'emergency' as PageId, label: 'Emergency Help Centre (1930)' },
            ].map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[44px] w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#161D26] text-emerald-400 font-semibold'
                      : 'text-[#CBD5E1] hover:bg-[#131922] hover:text-[#EEF2F6]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {item.id === 'history' && <History className="h-4 w-4" />}
                    {item.label}
                  </span>
                  {isActive && (
                    <span className="text-xs font-normal text-[#8B98AA]">Active</span>
                  )}
                </button>
              );
            })}

            {/* Mobile Theme Switcher Strip */}
            <div className="mt-3 border-t border-[#212B38] pt-3">
              <p className="px-3 text-xs font-medium text-[#8B98AA] mb-2">
                Appearance &amp; Background
              </p>
              <div className="grid grid-cols-2 gap-2 px-1">
                {THEME_OPTIONS.slice(0, 4).map((opt) => {
                  const isSelected =
                    theme.mode === opt.mode && theme.bgOption === opt.bgOption;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        handleSelectOption(opt.mode, opt.bgOption);
                        setMobileOpen(false);
                      }}
                      className={`flex items-center gap-2 rounded-lg border p-2 text-xs text-left transition-colors ${
                        isSelected
                          ? 'border-emerald-500/50 bg-[#161D26] text-[#EEF2F6]'
                          : 'border-[#212B38] bg-[#10151C] text-[#9AA7B8]'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border shrink-0"
                        style={{
                          backgroundColor: opt.swatch,
                          borderColor: opt.border,
                        }}
                      />
                      <span className="truncate">{opt.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
