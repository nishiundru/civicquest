import { Droplets, Flame, Leaf, RotateCcw, Shield, Trees, Volume2 } from 'lucide-react';
import { BADGE_CATALOG, getCitizenLevel } from '../data/civicData';
import { BadgeItem, CitizenProfile } from '../types/civic';

interface ImpactAndBadgesProps {
  citizen: CitizenProfile;
  onResetPrototype: () => void;
}

function getBadgeMetricValue(citizen: CitizenProfile, badge: BadgeItem): number {
  switch (badge.metricKey) {
    case 'missionsCompleted':
      return citizen.missionsCompleted;
    case 'streakDays':
      return citizen.streakDays;
    case 'wasteKg':
      return citizen.wasteKg;
    case 'waterLitres':
      return citizen.waterLitres;
    case 'publicSqm':
      return citizen.publicSqm;
    case 'drivesJoined':
      return citizen.drivesJoined.length;
  }
}

function BadgeEmblem({ type, earned }: { type: BadgeItem['emblemType']; earned: boolean }) {
  const iconClass = earned ? 'h-4 w-4 text-[#0F766E]' : 'h-4 w-4 text-[#52525B]';
  switch (type) {
    case 'segregation':
      return <Leaf className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case 'water':
      return <Droplets className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case 'streak':
      return <Flame className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case 'park':
      return <Trees className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case 'warden':
      return <Shield className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case 'voice':
      return <Volume2 className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
  }
}

export function ImpactAndBadges({ citizen, onResetPrototype }: ImpactAndBadgesProps) {
  const maxDailyXp = Math.max(220, ...citizen.dailyHistory.map((d) => d.xpEarned));
  const unlockedCount = BADGE_CATALOG.filter(
    (b) => getBadgeMetricValue(citizen, b) >= b.targetValue
  ).length;
  const levelInfo = getCitizenLevel(citizen.xp);

  return (
    <section
      id="impact"
      className="mx-auto max-w-7xl px-4 pt-8 pb-24 sm:px-6 sm:pt-10 lg:px-8 lg:pb-12"
      aria-labelledby="impact-heading"
    >
      <div className="border-b border-[#E4E4E7] pb-5">
        <h1
          id="impact-heading"
          className="font-display text-3xl font-bold tracking-[-0.025em] text-[#18181B] sm:text-4xl"
        >
          Impact Ledger & Badges
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#52525B]">
          Seven-day consistency, verified field records, and civic honours earned in your ward.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 border-y border-[#E4E4E7] lg:grid-cols-4 divide-y divide-[#E4E4E7] lg:divide-y-0 lg:divide-x">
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

      <div className="mt-6 grid grid-cols-1 overflow-hidden rounded-lg border border-[#E4E4E7] bg-white lg:grid-cols-12 divide-y divide-[#E4E4E7] lg:divide-y-0 lg:divide-x">
        <div className="p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-bold tracking-[-0.025em] text-[#18181B]">
                7-Day Habit Consistency
              </h3>
              <p className="text-xs text-[#52525B]">Daily XP from verified actions</p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#0F766E] tabular-nums">
              {citizen.streakDays}-day streak
            </span>
          </div>

          <div className="mt-6 flex h-44 items-end justify-between gap-3 border-b border-[#E4E4E7] pb-3">
            {citizen.dailyHistory.map((point) => {
              const heightPct = Math.max(8, Math.round((point.xpEarned / maxDailyXp) * 100));
              const hasActivity = point.xpEarned > 0;
              return (
                <div
                  key={point.dayLabel}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                >
                  <span className="font-mono text-[11px] text-[#52525B] tabular-nums">
                    {point.xpEarned > 0 ? point.xpEarned : '—'}
                  </span>
                  <div
                    className={`w-full max-w-[38px] rounded-t-sm transition-all duration-300 ${
                      hasActivity ? 'bg-[#0F766E]' : 'bg-[#E4E4E7]'
                    }`}
                    style={{ height: `${heightPct}%` }}
                    title={`${point.dayLabel}: ${point.xpEarned} XP`}
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-2 flex items-center justify-between gap-3">
            {citizen.dailyHistory.map((point) => (
              <span
                key={point.dayLabel}
                className="flex-1 text-center text-xs font-medium text-[#52525B]"
              >
                {point.dayLabel}
              </span>
            ))}
          </div>
        </div>

        <div className="p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-bold tracking-[-0.025em] text-[#18181B]">
                Verified Field Log
              </h3>
              <p className="text-xs text-[#52525B]">Recent ground evidence submitted</p>
            </div>
            <span className="font-mono text-xs font-medium text-[#52525B] tabular-nums">
              {citizen.submissions.length} logged
            </span>
          </div>

          {citizen.submissions.length === 0 ? (
            <p className="mt-6 text-sm text-[#52525B]">
              No submissions yet. Pick any mission above to log your first verified civic action.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[#E4E4E7]">
              {citizen.submissions.slice(0, 4).map((sub) => (
                <li key={sub.id} className="py-3.5 first:pt-1 last:pb-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#18181B] truncate">
                        {sub.missionTitle}
                      </p>
                      <p className="mt-0.5 text-xs text-[#52525B] line-clamp-2">{sub.note}</p>
                      <p className="mt-1 text-xs text-[#71717A]">
                        {sub.wardName} · {sub.timestamp}
                      </p>
                    </div>
                    <div className="shrink-0 text-right font-mono tabular-nums">
                      <p className="text-xs font-semibold text-[#0F766E]">+{sub.xpAwarded} XP</p>
                      <p className="mt-0.5 text-[11px] text-[#52525B]">
                        +{sub.impactDelta} {sub.impactUnit}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-8">
        <div className="flex flex-col gap-1 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-lg font-bold tracking-[-0.025em] text-[#18181B]">
              Civic Honours
            </h3>
            <p className="text-xs text-[#52525B]">
              Earned automatically as your verified ward impact grows
            </p>
          </div>
          <p className="font-mono text-xs font-semibold text-[#18181B] tabular-nums">
            {unlockedCount} / {BADGE_CATALOG.length} unlocked
          </p>
        </div>

        <div className="grid grid-cols-1 overflow-hidden rounded-lg border border-[#E4E4E7] bg-white sm:grid-cols-2 lg:grid-cols-3 divide-y divide-[#E4E4E7] sm:divide-x">
          {BADGE_CATALOG.map((badge) => {
            const currentVal = getBadgeMetricValue(citizen, badge);
            const earned = currentVal >= badge.targetValue;
            const pct = Math.min(100, Math.round((currentVal / badge.targetValue) * 100));

            return (
              <div key={badge.id} className={`p-5 ${earned ? 'bg-[#F0FDFA]' : 'bg-white'}`}>
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white">
                    <BadgeEmblem type={badge.emblemType} earned={earned} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-sm font-bold tracking-[-0.025em] text-[#18181B] truncate">
                        {badge.name}
                      </h4>
                      <span
                        className={`font-mono text-[11px] font-semibold shrink-0 tabular-nums ${
                          earned ? 'text-[#0F766E]' : 'text-[#52525B]'
                        }`}
                      >
                        {earned ? 'Unlocked' : `${pct}%`}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#52525B]">{badge.criteria}</p>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#E4E4E7]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          earned ? 'bg-[#0F766E]' : 'bg-[#A1A1AA]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <footer className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#E4E4E7] pt-6 text-xs text-[#52525B] sm:flex-row sm:items-center">
        <p>CivicQuest · Public Infrastructure & Civic Services · Saved locally in this browser</p>
        <button
          type="button"
          onClick={onResetPrototype}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 font-medium text-[#18181B] transition-colors duration-150 ease-out hover:bg-[#F4F4F5] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
          <span>Reset Demo Data</span>
        </button>
      </footer>
    </section>
  );
}
