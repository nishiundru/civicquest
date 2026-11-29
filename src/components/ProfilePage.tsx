import { useEffect, useState } from 'react';
import { ArrowLeft, Check, LogIn, LogOut, MapPin, RotateCcw, ShieldCheck, User } from 'lucide-react';
import { INITIAL_WARDS, LANGUAGES, getCitizenLevel } from '../data/civicData';
import { CitizenProfile, LanguageCode, NeighbourhoodWard } from '../types/civic';

interface AuthAccountSummary {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

interface ProfilePageProps {
  citizen: CitizenProfile;
  wards: NeighbourhoodWard[];
  wardRank: number;
  authUser: AuthAccountSummary | null;
  authBusy: boolean;
  authError: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onSaveProfile: (updates: {
    name: string;
    wardId: string;
    wardLabel: string;
    city: string;
    preferredLanguage: LanguageCode;
  }) => void;
  onBackToDashboard: () => void;
  onResetPrototype: () => void;
}

export function ProfilePage({
  citizen,
  wards,
  wardRank,
  authUser,
  authBusy,
  authError,
  onSignIn,
  onSignOut,
  onSaveProfile,
  onBackToDashboard,
  onResetPrototype,
}: ProfilePageProps) {
  const [name, setName] = useState(citizen.name);
  const [wardId, setWardId] = useState(citizen.wardId);
  const [wardLabel, setWardLabel] = useState(citizen.wardLabel);
  const [city, setCity] = useState(citizen.city);
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageCode>(
    citizen.preferredLanguage
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  useEffect(() => {
    setName(citizen.name);
    setWardId(citizen.wardId);
    setWardLabel(citizen.wardLabel);
    setCity(citizen.city);
    setPreferredLanguage(citizen.preferredLanguage);
  }, [citizen]);

  const levelInfo = getCitizenLevel(citizen.xp);
  const presetWards = INITIAL_WARDS;
  const matchedPreset = presetWards.find(
    (w) =>
      w.id === wardId &&
      w.wardName.toLowerCase() === wardLabel.trim().toLowerCase() &&
      w.city.toLowerCase() === city.trim().toLowerCase()
  );

  const hasUnsavedChanges =
    name.trim() !== citizen.name ||
    wardLabel.trim() !== citizen.wardLabel ||
    city.trim() !== citizen.city ||
    wardId !== citizen.wardId ||
    preferredLanguage !== citizen.preferredLanguage;

  function handleSelectPresetWard(selectedId: string) {
    setSavedNotice(false);
    setValidationError(null);
    if (selectedId === 'custom') {
      setWardId('ward-custom');
      return;
    }
    const found = presetWards.find((w) => w.id === selectedId);
    if (found) {
      setWardId(found.id);
      setWardLabel(found.wardName);
      setCity(found.city);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanWard = wardLabel.trim();
    const cleanCity = city.trim();

    if (!cleanName) {
      setValidationError('Enter a citizen display name.');
      return;
    }
    if (!cleanWard || !cleanCity) {
      setValidationError('Enter both a ward or neighbourhood and a city.');
      return;
    }

    const matchingPreset = presetWards.find(
      (w) =>
        w.wardName.toLowerCase() === cleanWard.toLowerCase() &&
        w.city.toLowerCase() === cleanCity.toLowerCase()
    );

    const resolvedWardId = matchingPreset ? matchingPreset.id : 'ward-custom';

    setValidationError(null);
    onSaveProfile({
      name: cleanName,
      wardId: resolvedWardId,
      wardLabel: cleanWard,
      city: cleanCity,
      preferredLanguage,
    });
    setWardId(resolvedWardId);
    setSavedNotice(true);
  }

  function handleDiscard() {
    setName(citizen.name);
    setWardId(citizen.wardId);
    setWardLabel(citizen.wardLabel);
    setCity(citizen.city);
    setPreferredLanguage(citizen.preferredLanguage);
    setValidationError(null);
    setSavedNotice(false);
  }

  const initials = (name.trim() || 'CQ')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const previewWard = wards.find((w) => w.id === wardId);
  const selectedLangObj = LANGUAGES.find((l) => l.code === preferredLanguage) ?? LANGUAGES[0];

  return (
    <section
      aria-labelledby="profile-page-heading"
      className="mx-auto max-w-7xl px-4 pt-8 pb-24 sm:px-6 sm:pt-10 lg:px-8 lg:pb-12"
    >
      <div className="flex flex-col gap-4 border-b border-[#E4E4E7] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[#0F766E] transition-colors duration-150 ease-out hover:text-[#115E59] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            <span>Back to Voice Desk</span>
          </button>
          <h1
            id="profile-page-heading"
            className="mt-2 font-display text-3xl font-bold tracking-[-0.025em] text-[#18181B] sm:text-4xl"
          >
            Citizen Profile
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#52525B]">
            {authUser
              ? 'Signed in with Google. Changes to your name, ward, and progress sync to your cloud account.'
              : 'Sign in with Google to save your citizen profile, XP, and mission logs across devices.'}
          </p>
        </div>

        <div className="font-mono text-xs text-[#52525B] tabular-nums">
          Level {levelInfo.level} · {citizen.xp.toLocaleString()} XP · Ward Rank #{wardRank}
        </div>
      </div>

      <div className="mt-6 rounded-lg border border-[#E4E4E7] bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5 min-w-0">
            {authUser?.photoURL ? (
              <img
                src={authUser.photoURL}
                alt={authUser.displayName || citizen.name}
                referrerPolicy="no-referrer"
                className="h-11 w-11 shrink-0 rounded-full border border-[#E4E4E7] object-cover"
              />
            ) : (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E4E4E7] bg-[#FAFAF9] text-[#0F766E]">
                <ShieldCheck className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#18181B] truncate">
                {authUser ? `Signed in as ${authUser.displayName || citizen.name}` : 'Guest Session (Local Only)'}
              </p>
              <p className="mt-0.5 text-xs text-[#52525B] truncate">
                {authUser
                  ? `${authUser.email || 'Verified Google account'} · Synced to Firestore`
                  : 'Sign in with Google to persist your profile and civic logs in the cloud.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {authUser ? (
              <button
                type="button"
                disabled={authBusy}
                onClick={onSignOut}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-4 py-2 text-xs font-semibold text-[#18181B] transition-colors duration-150 ease-out hover:bg-[#F4F4F5] disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                <LogOut className="h-4 w-4 text-[#52525B]" strokeWidth={1.5} aria-hidden="true" />
                <span>{authBusy ? 'Signing out...' : 'Sign Out'}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={onSignIn}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#18181B] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 ease-out hover:bg-[#27272A] disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                <LogIn className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                <span>{authBusy ? 'Signing in...' : 'Sign in with Google'}</span>
              </button>
            )}
          </div>
        </div>

        {authError && (
          <p className="mt-3 text-xs font-medium text-[#B91C1C]" role="alert">
            {authError}
          </p>
        )}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-[#E4E4E7] bg-white p-6 sm:p-8 lg:col-span-7"
        >
          <div className="border-b border-[#E4E4E7] pb-4">
            <h2 className="font-display text-lg font-bold tracking-[-0.025em] text-[#18181B]">
              Identity & Location Settings
            </h2>
            <p className="mt-1 text-xs text-[#52525B]">
              Used across your dashboard header, Voice Desk, evidence logs, and ward standings.
            </p>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="profile-name-input"
                className="block text-xs font-semibold text-[#18181B]"
              >
                Display Name
              </label>
              <input
                id="profile-name-input"
                type="text"
                maxLength={60}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSavedNotice(false);
                  setValidationError(null);
                }}
                placeholder="Enter your name or citizen alias"
                className="mt-2 min-h-[44px] w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAF9] px-3.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#0F766E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="profile-ward-preset"
                className="block text-xs font-semibold text-[#18181B]"
              >
                Participating Ward Preset
              </label>
              <select
                id="profile-ward-preset"
                value={matchedPreset ? matchedPreset.id : 'custom'}
                onChange={(e) => handleSelectPresetWard(e.target.value)}
                className="mt-2 min-h-[44px] w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAF9] px-3.5 text-sm text-[#18181B] focus:border-[#0F766E] focus:outline-none cursor-pointer"
              >
                {presetWards.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.wardName} — {w.city}
                  </option>
                ))}
                <option value="custom">Custom neighbourhood / ward</option>
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profile-ward-input"
                  className="block text-xs font-semibold text-[#18181B]"
                >
                  Ward / Neighbourhood
                </label>
                <input
                  id="profile-ward-input"
                  type="text"
                  maxLength={64}
                  value={wardLabel}
                  onChange={(e) => {
                    setWardLabel(e.target.value);
                    setSavedNotice(false);
                    setValidationError(null);
                  }}
                  placeholder="e.g. Indiranagar Ward 14"
                  className="mt-2 min-h-[44px] w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAF9] px-3.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-city-input"
                  className="block text-xs font-semibold text-[#18181B]"
                >
                  City
                </label>
                <input
                  id="profile-city-input"
                  type="text"
                  maxLength={48}
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    setSavedNotice(false);
                    setValidationError(null);
                  }}
                  placeholder="e.g. Bengaluru"
                  className="mt-2 min-h-[44px] w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAF9] px-3.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#0F766E] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-language-select"
                className="block text-xs font-semibold text-[#18181B]"
              >
                Preferred Voice & Display Language
              </label>
              <select
                id="profile-language-select"
                value={preferredLanguage}
                onChange={(e) => {
                  setPreferredLanguage(e.target.value as LanguageCode);
                  setSavedNotice(false);
                }}
                className="mt-2 min-h-[44px] w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAF9] px-3.5 text-sm text-[#18181B] focus:border-[#0F766E] focus:outline-none cursor-pointer"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeName} ({lang.englishName})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {validationError && (
            <p className="mt-4 text-xs font-medium text-[#B91C1C]" role="alert">
              {validationError}
            </p>
          )}

          {savedNotice && !hasUnsavedChanges && (
            <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
              <Check className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>
                {authUser
                  ? 'Profile updated and synced to your Google account.'
                  : 'Profile updated and saved locally.'}
              </span>
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#E4E4E7] pt-5">
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 ease-out hover:bg-[#115E59] active:bg-[#134E4A] whitespace-nowrap cursor-pointer"
            >
              Save Profile
            </button>
            <button
              type="button"
              disabled={!hasUnsavedChanges}
              onClick={handleDiscard}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-semibold text-[#18181B] transition-colors duration-150 ease-out hover:bg-[#F4F4F5] disabled:opacity-45 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
            >
              Discard Changes
            </button>
          </div>
        </form>

        <aside className="space-y-6 lg:col-span-5">
          <div className="rounded-lg border border-[#E4E4E7] bg-white p-6">
            <div className="flex items-center gap-3.5 border-b border-[#E4E4E7] pb-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E4E4E7] bg-[#FAFAF9] font-display text-sm font-bold text-[#0F766E]">
                {initials || <User className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />}
              </div>
              <div className="min-w-0">
                <p className="font-display text-base font-bold text-[#18181B] truncate">
                  {name.trim() || 'Citizen'}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-[#52525B] truncate">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" strokeWidth={1.5} aria-hidden="true" />
                  <span className="truncate">
                    {wardLabel.trim() || 'Ward'} · {city.trim() || 'City'}
                  </span>
                </p>
              </div>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-4">
              <div>
                <dt className="text-xs text-[#52525B]">Civic Tier</dt>
                <dd className="mt-1 text-sm font-semibold text-[#18181B]">
                  {levelInfo.title}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#52525B]">Voice Language</dt>
                <dd className="mt-1 text-sm font-semibold text-[#18181B]">
                  {selectedLangObj.nativeName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#52525B]">Total Experience</dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-[#18181B] tabular-nums">
                  {citizen.xp.toLocaleString()} XP
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#52525B]">Current Streak</dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-[#0F766E] tabular-nums">
                  {citizen.streakDays} days
                </dd>
              </div>
            </dl>

            {previewWard && (
              <p className="mt-5 border-t border-[#E4E4E7] pt-4 text-xs text-[#52525B] tabular-nums">
                {previewWard.wardName} has {previewWard.activeCitizens} active citizens and{' '}
                {previewWard.weeklyXp.toLocaleString()} weekly XP.
              </p>
            )}
          </div>

          <div className="rounded-lg border border-[#E4E4E7] bg-white p-6">
            <h3 className="font-display text-sm font-bold tracking-[-0.025em] text-[#18181B]">
              Quick Switch City & Ward
            </h3>
            <p className="mt-1 text-xs text-[#52525B]">
              Preview how CivicQuest tracks standings in another neighbourhood.
            </p>
            <div className="mt-3 divide-y divide-[#E4E4E7] border-y border-[#E4E4E7]">
              {presetWards.map((preset) => {
                const isSelected =
                  wardLabel.trim().toLowerCase() === preset.wardName.toLowerCase() &&
                  city.trim().toLowerCase() === preset.city.toLowerCase();
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPresetWard(preset.id)}
                    className={`flex min-h-[42px] w-full items-center justify-between gap-3 px-2 py-2 text-left text-xs transition-colors duration-150 cursor-pointer ${
                      isSelected ? 'bg-[#F0FDFA] font-semibold text-[#0F766E]' : 'hover:bg-[#FAFAF9] text-[#18181B]'
                    }`}
                  >
                    <span className="truncate">
                      {preset.wardName} · {preset.city}
                    </span>
                    <span className="font-mono text-[11px] text-[#52525B] tabular-nums shrink-0">
                      {preset.weeklyXp.toLocaleString()} XP
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 border-t border-[#E4E4E7] pt-4">
              {!confirmingReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmingReset(true)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  <span>Reset Prototype Profile & Progress</span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-[#52525B]">Reset all local changes?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onResetPrototype();
                      setConfirmingReset(false);
                      setSavedNotice(false);
                    }}
                    className="inline-flex min-h-[36px] items-center rounded-lg bg-[#18181B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#27272A] cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="inline-flex min-h-[36px] items-center rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
