import { ArrowRight, Globe, LogIn, MapPin, Mic } from 'lucide-react';
import { CIVIC_IMAGES } from '../data/assets';
import { LANGUAGES, getCitizenLevel } from '../data/civicData';
import { CitizenProfile, LanguageCode } from '../types/civic';

interface HeroOverviewProps {
  citizen: CitizenProfile;
  selectedLanguage: LanguageCode;
  wardRank: number;
  isSignedIn: boolean;
  isAuthBusy: boolean;
  onSelectLanguage: (lang: LanguageCode) => void;
  onStartVoiceQuest: () => void;
  onBrowseMissions: () => void;
  onOpenProfile: () => void;
  onSignIn: () => void;
}

export function HeroOverview({
  citizen,
  selectedLanguage,
  wardRank,
  isSignedIn,
  isAuthBusy,
  onSelectLanguage,
  onStartVoiceQuest,
  onBrowseMissions,
  onOpenProfile,
  onSignIn,
}: HeroOverviewProps) {
  const activeLang = LANGUAGES.find((l) => l.code === selectedLanguage) ?? LANGUAGES[0];
  const levelInfo = getCitizenLevel(citizen.xp);

  return (
    <section id="top" className="mx-auto max-w-7xl px-4 pt-10 pb-12 sm:px-6 lg:px-8 lg:pt-14 lg:pb-16">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E4E7] pb-4">
              <div className="flex min-w-0 flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenProfile}
                  aria-label="Edit citizen name and location"
                  className="group flex min-h-[40px] items-center gap-3 rounded-lg pr-2 text-left transition-colors duration-150 ease-out hover:bg-[#F4F4F5] cursor-pointer"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#0F766E]">
                    <MapPin className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#18181B] truncate group-hover:text-[#0F766E]">
                      {citizen.name}
                    </p>
                    <p className="text-xs text-[#52525B] truncate tabular-nums">
                      {citizen.wardLabel} · {citizen.city} · Rank #{wardRank} · Edit profile
                    </p>
                  </div>
                </button>

                {!isSignedIn && (
                  <button
                    type="button"
                    disabled={isAuthBusy}
                    onClick={onSignIn}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-semibold text-[#18181B] transition-colors duration-150 ease-out hover:bg-[#F4F4F5] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <LogIn className="h-3.5 w-3.5 text-[#0F766E]" strokeWidth={1.5} aria-hidden="true" />
                    <span>{isAuthBusy ? 'Signing in...' : 'Sign in'}</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-[#52525B]" strokeWidth={1.5} aria-hidden="true" />
                <label htmlFor="hero-language-select" className="sr-only">
                  Select language
                </label>
                <select
                  id="hero-language-select"
                  value={selectedLanguage}
                  onChange={(e) => onSelectLanguage(e.target.value as LanguageCode)}
                  className="min-h-[40px] rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-sm font-medium text-[#18181B] transition-colors duration-150 ease-out hover:border-[#D4D4D8] cursor-pointer"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.nativeName} ({lang.englishName})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-8">
              <p className="text-sm font-medium text-[#0F766E]">{activeLang.greeting}</p>
              <h1 className="mt-3 font-display text-3xl font-bold tracking-[-0.025em] text-[#18181B] sm:text-4xl lg:text-[44px] lg:leading-[1.1]">
                Daily civic actions, logged by voice and verified in your ward
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#52525B]">
                Speak in your preferred Indian language to receive neighbourhood tasks for waste
                segregation, leak prevention, and shared public spaces. Verify field work with a
                photo and track your ward’s weekly progress.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartVoiceQuest}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 ease-out hover:bg-[#115E59] active:bg-[#134E4A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Mic className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Open Voice Desk</span>
            </button>
            <button
              type="button"
              onClick={onBrowseMissions}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-5 py-2.5 text-sm font-semibold text-[#18181B] transition-colors duration-150 ease-out hover:bg-[#F4F4F5] active:bg-[#E4E4E7] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View Missions</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#18181B] lg:col-span-5 min-h-[280px]">
          <img
            src={CIVIC_IMAGES.park}
            alt="Sunlit Indian neighbourhood park corridor with clean pedestrian walkway and segregated waste bins"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <p className="text-xs font-medium text-white/80">
              Indiranagar Ward 14 · Active Weekly Drive
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold tracking-[-0.025em] text-white">
              100-Home Zero-Mixed-Waste Week
            </h2>
            <p className="mt-1.5 text-sm text-white/85 tabular-nums">
              142 neighbours active · 384 of 500 morning handovers verified
            </p>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full bg-[#14B8A6] transition-all duration-300"
                style={{ width: '77%' }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-2 border-y border-[#E4E4E7] lg:grid-cols-4 divide-y divide-[#E4E4E7] lg:divide-y-0 lg:divide-x">
        <div className="py-5 pr-4 lg:px-6 lg:first:pl-0">
          <p className="text-xs font-medium text-[#52525B]">
            Level {levelInfo.level} · {levelInfo.title}
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-[#18181B] tabular-nums">
            {citizen.xp.toLocaleString()} XP
          </p>
          <div className="mt-3 flex items-center justify-between text-xs text-[#52525B] tabular-nums">
            <span>Next tier {levelInfo.nextLevelXp} XP</span>
            <span>{levelInfo.progressPercent}%</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E4E4E7]">
            <div
              className="h-full rounded-full bg-[#0F766E] transition-all duration-300"
              style={{ width: `${levelInfo.progressPercent}%` }}
            />
          </div>
        </div>

        <div className="py-5 pl-4 lg:px-6">
          <p className="text-xs font-medium text-[#52525B]">Active Streak</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-[#18181B] tabular-nums">
            {citizen.streakDays} days
          </p>
          <p className="mt-3 text-xs text-[#52525B] tabular-nums">
            {citizen.missionsCompleted} verified actions logged
          </p>
        </div>

        <div className="py-5 pr-4 lg:px-6">
          <p className="text-xs font-medium text-[#52525B]">Waste Diverted</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-[#18181B] tabular-nums">
            {citizen.wasteKg.toFixed(1)} kg
          </p>
          <p className="mt-3 text-xs text-[#52525B]">Wet & dry bins separated before pickup</p>
        </div>

        <div className="py-5 pl-4 lg:px-6 lg:last:pr-0">
          <p className="text-xs font-medium text-[#52525B]">Water Conserved</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-[#0F766E] tabular-nums">
            {citizen.waterLitres} L
          </p>
          <p className="mt-3 text-xs text-[#52525B]">Tap leak audits & drain clearing</p>
        </div>
      </div>
    </section>
  );
}
