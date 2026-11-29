import { useMemo, useState } from 'react';
import { Camera, CheckCircle2, Search } from 'lucide-react';
import { CIVIC_IMAGES } from '../data/assets';
import { LanguageCode, Mission, MissionCategory } from '../types/civic';

interface MissionBoardProps {
  missions: Mission[];
  completedMissionIds: string[];
  selectedLanguage: LanguageCode;
  wardLabel?: string;
  onSelectMission: (mission: Mission) => void;
}

const CATEGORY_LABELS: Record<MissionCategory | 'all', string> = {
  all: 'All Missions',
  waste: 'Waste & Recycling',
  water: 'Water Stewardship',
  public_space: 'Public Spaces',
  energy: 'Shared Energy',
};

export function MissionBoard({
  missions,
  completedMissionIds,
  selectedLanguage,
  wardLabel,
  onSelectMission,
}: MissionBoardProps) {
  const [categoryFilter, setCategoryFilter] = useState<MissionCategory | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredMissions = useMemo(() => {
    return missions.filter((m) => {
      const matchesCat = categoryFilter === 'all' || m.category === categoryFilter;
      const localized = m.localizedTitle[selectedLanguage] ?? '';
      const q = searchTerm.trim().toLowerCase();
      const matchesQuery =
        !q ||
        m.title.toLowerCase().includes(q) ||
        localized.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.wardTag.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [missions, categoryFilter, searchTerm, selectedLanguage]);

  return (
    <section
      id="missions"
      className="mx-auto max-w-7xl px-4 pt-8 pb-24 sm:px-6 sm:pt-10 lg:px-8 lg:pb-12"
      aria-labelledby="missions-heading"
    >
      <div className="flex flex-col gap-4 border-b border-[#E4E4E7] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1
            id="missions-heading"
            className="font-display text-3xl font-bold tracking-[-0.025em] text-[#18181B] sm:text-4xl"
          >
            {wardLabel ? `${wardLabel} Missions` : 'Neighbourhood Missions'}
          </h1>
          <p className="mt-1.5 text-sm text-[#52525B]">
            Select an action around your block and upload photo proof to verify ward impact.
          </p>
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52525B]"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <label htmlFor="mission-search" className="sr-only">
            Search civic missions
          </label>
          <input
            id="mission-search"
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search missions or streets..."
            className="min-h-[44px] w-full rounded-lg border border-[#E4E4E7] bg-white pl-9 pr-3 text-sm text-[#18181B] placeholder:text-[#71717A]"
          />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-1.5">
        {(Object.keys(CATEGORY_LABELS) as Array<MissionCategory | 'all'>).map((cat) => {
          const active = categoryFilter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ease-out whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#18181B] text-white'
                  : 'border border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5]'
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          );
        })}
      </div>

      {filteredMissions.length === 0 ? (
        <div className="mt-6 rounded-lg border border-[#E4E4E7] bg-white p-10 text-center">
          <p className="font-display text-lg font-semibold tracking-[-0.025em] text-[#18181B]">
            No matching missions
          </p>
          <p className="mt-1 text-sm text-[#52525B]">
            Clear your search term or switch back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('all');
              setSearchTerm('');
            }}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 ease-out hover:bg-[#115E59] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredMissions.map((mission) => {
            const isCompleted = completedMissionIds.includes(mission.id);
            const localizedName = mission.localizedTitle[selectedLanguage];
            const imageSrc = CIVIC_IMAGES[mission.imageKey];

            return (
              <article
                key={mission.id}
                className="flex flex-col justify-between overflow-hidden rounded-lg border border-[#E4E4E7] bg-white"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4F4F5]">
                    <img
                      src={imageSrc}
                      alt={mission.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="p-5">
                    <p className="font-mono text-xs font-medium text-[#52525B] tabular-nums">
                      {CATEGORY_LABELS[mission.category]} · {mission.durationMinutes} min · +
                      {mission.xpReward} XP
                    </p>

                    <h3 className="mt-2 font-display text-lg font-bold tracking-[-0.025em] text-[#18181B]">
                      {mission.title}
                    </h3>

                    {localizedName && selectedLanguage !== 'en-IN' && (
                      <p className="mt-1 text-xs font-medium text-[#0F766E]">{localizedName}</p>
                    )}

                    <p className="mt-2.5 text-sm leading-relaxed text-[#52525B]">
                      {mission.description}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#E4E4E7] px-5 py-4">
                  <div className="mb-3 flex items-center justify-between font-mono text-xs text-[#52525B] tabular-nums">
                    <span>
                      +{mission.impactMetric.value} {mission.impactMetric.unitLabel}
                    </span>
                    <span>{mission.completedCount} verified</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectMission(mission)}
                    className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors duration-150 ease-out whitespace-nowrap cursor-pointer ${
                      isCompleted
                        ? 'border border-[#0F766E] bg-[#F0FDFA] text-[#0F766E] hover:bg-[#CCFBF1]'
                        : 'bg-[#0F766E] text-white hover:bg-[#115E59] active:bg-[#134E4A]'
                    }`}
                  >
                    {isCompleted ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                        <span>Completed · Log Again</span>
                      </>
                    ) : (
                      <>
                        <Camera className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                        <span>Submit Evidence</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
