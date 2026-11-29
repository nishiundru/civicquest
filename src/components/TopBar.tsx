import { Award, Compass, MapPin, Mic, User } from 'lucide-react';
import { ActiveSection } from '../types/civic';

interface TopBarProps {
  activeSection: ActiveSection;
  onNavigate: (section: ActiveSection) => void;
  onGoHome: () => void;
  onStartVoiceQuest: () => void;
}

export function TopBar({
  activeSection,
  onNavigate,
  onGoHome,
  onStartVoiceQuest,
}: TopBarProps) {
  const navItems: Array<{ id: ActiveSection; label: string }> = [
    { id: 'voice', label: 'Voice Desk' },
    { id: 'missions', label: 'Missions' },
    { id: 'neighbourhoods', label: 'Wards' },
    { id: 'impact', label: 'Impact' },
    { id: 'profile', label: 'Profile' },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#E4E4E7] bg-[#FAFAF9]">
        <div className="mx-auto flex h-14 lg:h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onGoHome();
            }}
            className="font-display text-lg font-bold tracking-[-0.025em] text-[#18181B] whitespace-nowrap shrink-0"
          >
            CivicQuest
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-8 text-sm font-medium text-[#52525B]"
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.id);
                  }}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors duration-150 ease-out border-b-2 ${
                    isActive
                      ? 'border-[#0F766E] text-[#18181B]'
                      : 'border-transparent hover:text-[#18181B]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onStartVoiceQuest}
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 ease-out hover:bg-[#115E59] active:bg-[#134E4A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Mic className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Speak Request</span>
            </button>
          </div>
        </div>
      </header>

      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#E4E4E7] bg-[#FAFAF9] lg:hidden"
      >
        <div className="grid h-14 grid-cols-5 items-center">
          <button
            type="button"
            onClick={() => onNavigate('voice')}
            className={`flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium whitespace-nowrap cursor-pointer ${
              activeSection === 'voice' ? 'text-[#0F766E]' : 'text-[#52525B]'
            }`}
          >
            <Mic className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span>Voice</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('missions')}
            className={`flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium whitespace-nowrap cursor-pointer ${
              activeSection === 'missions' ? 'text-[#0F766E]' : 'text-[#52525B]'
            }`}
          >
            <Compass className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span>Missions</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('neighbourhoods')}
            className={`flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium whitespace-nowrap cursor-pointer ${
              activeSection === 'neighbourhoods' ? 'text-[#0F766E]' : 'text-[#52525B]'
            }`}
          >
            <MapPin className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span>Wards</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('impact')}
            className={`flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium whitespace-nowrap cursor-pointer ${
              activeSection === 'impact' ? 'text-[#0F766E]' : 'text-[#52525B]'
            }`}
          >
            <Award className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span>Impact</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className={`flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium whitespace-nowrap cursor-pointer ${
              activeSection === 'profile' ? 'text-[#0F766E]' : 'text-[#52525B]'
            }`}
          >
            <User className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span>Profile</span>
          </button>
        </div>
      </nav>
    </>
  );
}
