import { Check, Plus, Users } from 'lucide-react';
import { CollaborativeDrive, NeighbourhoodWard } from '../types/civic';

interface NeighbourhoodHubProps {
  drives: CollaborativeDrive[];
  wards: NeighbourhoodWard[];
  onToggleJoinDrive: (driveId: string) => void;
  onContributeDrive: (driveId: string) => void;
}

export function NeighbourhoodHub({
  drives,
  wards,
  onToggleJoinDrive,
  onContributeDrive,
}: NeighbourhoodHubProps) {
  const sortedWards = [...wards].sort((a, b) => b.weeklyXp - a.weeklyXp);

  return (
    <section
      id="neighbourhoods"
      className="mx-auto max-w-7xl px-4 pt-8 pb-24 sm:px-6 sm:pt-10 lg:px-8 lg:pb-12"
      aria-labelledby="neighbourhoods-heading"
    >
      <div className="border-b border-[#E4E4E7] pb-5">
        <h1
          id="neighbourhoods-heading"
          className="font-display text-3xl font-bold tracking-[-0.025em] text-[#18181B] sm:text-4xl"
        >
          Ward Drives & Standings
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#52525B]">
          Join street-level drives and track how participating wards compare each week.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 overflow-hidden rounded-lg border border-[#E4E4E7] bg-white lg:grid-cols-3 divide-y divide-[#E4E4E7] lg:divide-y-0 lg:divide-x">
        {drives.map((drive) => {
          const pct = Math.min(100, Math.round((drive.currentProgress / drive.targetGoal) * 100));

          return (
            <article key={drive.id} className="flex flex-col justify-between p-6">
              <div>
                <p className="text-xs font-medium text-[#52525B]">
                  {drive.ward} · {drive.deadlineLabel}
                </p>
                <h3 className="mt-2 font-display text-lg font-bold tracking-[-0.025em] text-[#18181B]">
                  {drive.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#52525B]">{drive.summary}</p>

                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs font-medium text-[#18181B] tabular-nums">
                    <span>
                      {drive.currentProgress.toLocaleString()} /{' '}
                      {drive.targetGoal.toLocaleString()} {drive.unit}
                    </span>
                    <span className="font-mono">{pct}%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E4E4E7]">
                    <div
                      className="h-full rounded-full bg-[#0F766E] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-2.5 flex items-center gap-1.5 text-xs text-[#52525B] tabular-nums">
                    <Users className="h-3.5 w-3.5 text-[#52525B]" strokeWidth={1.5} aria-hidden="true" />
                    <span>{drive.participants} neighbours participating</span>
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 border-t border-[#E4E4E7] pt-4">
                <button
                  type="button"
                  onClick={() => onToggleJoinDrive(drive.id)}
                  className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ease-out whitespace-nowrap cursor-pointer ${
                    drive.joined
                      ? 'border border-[#0F766E] bg-[#F0FDFA] text-[#0F766E] hover:bg-[#CCFBF1]'
                      : 'bg-[#18181B] text-white hover:bg-[#27272A]'
                  }`}
                >
                  {drive.joined ? (
                    <>
                      <Check className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                      <span>Joined Drive</span>
                    </>
                  ) : (
                    <span>Join Drive</span>
                  )}
                </button>

                {drive.joined && (
                  <button
                    type="button"
                    onClick={() => onContributeDrive(drive.id)}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 ease-out hover:bg-[#115E59] whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    <span>Log Entry</span>
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-8 overflow-hidden rounded-lg border border-[#E4E4E7] bg-white">
        <div className="flex flex-col gap-1 border-b border-[#E4E4E7] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-lg font-bold tracking-[-0.025em] text-[#18181B]">
              City Ward Leaderboard
            </h3>
            <p className="text-xs text-[#52525B]">
              Weekly collective totals across participating residential wards
            </p>
          </div>
          <p className="text-xs font-medium text-[#0F766E]">Updated from verified logs</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E4E4E7] bg-[#FAFAF9] text-xs font-semibold text-[#52525B]">
                <th scope="col" className="px-6 py-3">
                  Rank
                </th>
                <th scope="col" className="px-4 py-3">
                  Ward & City
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Active Citizens
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Waste Diverted
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Water Saved
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Avg Streak
                </th>
                <th scope="col" className="px-6 py-3 text-right">
                  Weekly XP
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7]">
              {sortedWards.map((ward, index) => (
                <tr
                  key={ward.id}
                  className={`transition-colors duration-150 ${
                    ward.isUserWard ? 'bg-[#F0FDFA]' : 'hover:bg-[#FAFAF9]'
                  }`}
                >
                  <td className="px-6 py-3.5 font-mono text-xs font-semibold text-[#18181B] tabular-nums">
                    #{index + 1}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-semibold text-[#18181B]">
                      {ward.wardName}
                      {ward.isUserWard ? ' (Your Ward)' : ''}
                    </div>
                    <div className="text-xs text-[#52525B]">{ward.city}</div>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs text-[#18181B] tabular-nums">
                    {ward.activeCitizens}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs text-[#18181B] tabular-nums">
                    {ward.wasteDivertedKg.toFixed(1)} kg
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs text-[#0F766E] tabular-nums">
                    {ward.waterSavedLitres.toLocaleString()} L
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs text-[#52525B] tabular-nums">
                    {ward.avgStreakDays.toFixed(1)} d
                  </td>
                  <td className="px-6 py-3.5 text-right font-mono text-sm font-semibold text-[#18181B] tabular-nums">
                    {ward.weeklyXp.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
