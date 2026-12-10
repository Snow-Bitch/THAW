import {useState} from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  HelpCircle,
  Home,
  Lightbulb,
  Moon,
  Package,
  Pin,
  PinOff,
  Redo2,
  Save,
  Settings,
  Smartphone,
  Sun,
  Undo2,
} from 'lucide-react';
import {
  computeDerivedMetrics,
  formatCurrency,
  getTimeSlot,
  getTotalUnreadMessages,
  getWeekday,
} from '../engine/gameEngine';
import type {GameState, GameWorld, MainView} from '../engine/types';

interface SidebarProps {
  state: GameState;
  world: GameWorld;
  theme: 'light' | 'dark';
  activeView: MainView;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onToggleTheme: () => void;
  onSelectView: (view: MainView) => void;
  onOpenLoadSection: () => void;
  onPassTime: () => void;
  onSleep: () => void;
  onTogglePinNpc: (npcId: string) => void;
}

const STAT_HELP = [
  {label: 'Masc / Fem', text: 'Core gender presentation baseline. Equipped wardrobe clothing boosts Fem into combined Presentation.'},
  {label: 'Presentation', text: 'Fem + Outfit Bonus. Unlocks Matron Vane inspection (24+) and higher salon ranks.'},
  {label: 'Energy / Hygiene', text: 'Shifts cost Energy and trim Hygiene. Sleep at Your Apartment or drink Harborview coffee to recover.'},
  {label: 'Suspicion', text: 'Base suspicion modified by clothing. Lower keeps stewards off your back during shifts.'},
  {label: 'Skill / Will', text: 'Skill gates house promotions and intel yields; Willpower measures composure under pressure.'},
  {label: 'Cash / Debt', text: 'Shift base wages pay down Debt automatically; pocket Cash from tips buys silk at Maison Céleste.'},
];

const TIME_ICONS: Record<string, string> = {
  Morning: '🌅',
  Afternoon: '☀️',
  Evening: '🌆',
  'Late Night': '🌙',
};

export function Sidebar({
  state,
  world,
  theme,
  activeView,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onToggleTheme,
  onSelectView,
  onOpenLoadSection,
  onPassTime,
  onSleep,
  onTogglePinNpc,
}: SidebarProps) {
  const [tipsOpen, setTipsOpen] = useState(false);
  const [charsOpen, setCharsOpen] = useState(true);
  const [statsOpen, setStatsOpen] = useState(true);
  const [helpOpen, setHelpOpen] = useState(false);

  const derived = computeDerivedMetrics(state, world);
  const timeSlot = getTimeSlot(state);
  const weekday = getWeekday(state.day);
  const rankTitle = world.ranks[state.rank]?.title ?? state.rank;
  const unreadCount = getTotalUnreadMessages(state);
  const inScene = state.activeScene !== null;
  const currentLocation = world.locations[state.currentLocationId];
  const isAtHome = Boolean(currentLocation?.isHome);

  const playerName =
    typeof state.flags.playerName === 'string' && state.flags.playerName.trim()
      ? state.flags.playerName.trim()
      : 'Unfiled';
  const isUndercover = state.flags.agreed_to_undercover === true;
  const displayName = isUndercover
    ? String(state.flags.cover_name || 'Valerie Mercer')
    : playerName;
  const avatarChar = displayName[0]?.toUpperCase() || 'V';

  const statsList = [
    {label: 'Masc', value: String(state.stats.masc), accent: 'text-[var(--text-primary)]'},
    {label: 'Fem', value: String(state.stats.fem), accent: 'text-[var(--accent-secondary)]'},
    {label: 'Pres', value: `${derived.presentation}`, accent: 'text-[var(--accent-primary)]'},
    {label: 'Attract', value: String(derived.effectiveAttract), accent: 'text-[var(--accent-primary)]'},
    {
      label: 'Energy',
      value: `${state.stats.energy}/${state.stats.maxEnergy}`,
      accent: state.stats.energy <= 20 ? 'text-[var(--accent-danger)]' : 'text-[var(--accent-tertiary)]',
    },
    {label: 'Hygiene', value: String(state.stats.hygiene), accent: 'text-[var(--accent-tertiary)]'},
    {label: 'Skill', value: String(state.stats.skill), accent: 'text-[var(--text-primary)]'},
    {label: 'Will', value: String(state.stats.willpower), accent: 'text-[var(--text-primary)]'},
    {
      label: 'Susp',
      value: `${derived.effectiveSuspicion}%`,
      accent: derived.effectiveSuspicion >= 45 ? 'text-[var(--accent-warning)]' : 'text-[var(--text-primary)]',
    },
    {label: 'Heat', value: String(state.stats.heat), accent: 'text-[var(--accent-secondary)]'},
    {label: 'Rep', value: String(state.stats.rep), accent: 'text-[var(--text-primary)]'},
    {label: 'Shifts', value: String(state.shiftsCompleted), accent: 'text-[var(--text-secondary)]'},
  ];

  // Track pinned NPCs that currently have an active quest hint
  const trackedNpcs = state.pinnedNpcIds
    .map((id) => world.npcs[id])
    .filter(Boolean)
    .map((npc) => ({
      npc,
      hint: npc.getQuestHint(state, world),
    }))
    .filter((entry) => entry.hint !== null);

  return (
    <aside
      aria-label="Character & Game Sidebar"
      className="h-full w-full flex flex-col bg-[var(--bg-secondary)] border-r border-[var(--border-subtle)] text-[var(--text-primary)] select-none"
    >
      {/* Top Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
        {/* Top Row: Undo / Redo / Theme */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            aria-label="Undo"
            className="flex-1 min-h-[32px] px-2 rounded-[6px] bg-[var(--bg-tertiary)] border border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            aria-label="Redo"
            className="flex-1 min-h-[32px] px-2 rounded-[6px] bg-[var(--bg-tertiary)] border border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Redo2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Redo</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            className="min-h-[32px] min-w-[34px] px-2 rounded-[6px] bg-[var(--bg-tertiary)] border border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] inline-flex items-center justify-center cursor-pointer transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Character Card */}
        <div className="p-3 rounded-[10px] bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-2.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectView('inventory')}
              title="Open Inventory"
              className="w-11 h-11 rounded-[10px] shrink-0 bg-gradient-to-br from-[#2f2150] to-[#4a1f38] border border-[var(--border-default)] flex items-center justify-center font-display text-xl font-bold text-[#f0e6ff] cursor-pointer"
            >
              {avatarChar}
            </button>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold truncate">{displayName}</div>
              <div className="text-[11px] text-[var(--text-secondary)] truncate">
                {rankTitle} · {derived.styleLabel}
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-[11px] font-medium tabular-nums">
                <span className="text-[var(--text-secondary)]">Masc {state.stats.masc}</span>
                <span className="text-[var(--text-muted)]">/</span>
                <span className="text-[var(--accent-secondary)]">Fem {derived.presentation}</span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs tabular-nums">
            <button
              type="button"
              onClick={() => onSelectView('inventory')}
              className="px-2 py-1 rounded-[6px] bg-[var(--bg-tertiary)] hover:bg-[var(--bg-elevated)] font-semibold text-[var(--accent-tertiary)] cursor-pointer transition-colors"
            >
              {formatCurrency(state.stats.cash)}
            </button>
            <span
              className={`px-2 py-1 rounded-[6px] font-semibold ${
                state.stats.debt > 0
                  ? 'bg-[var(--accent-secondary)]/12 text-[var(--accent-secondary)]'
                  : 'bg-[var(--bg-tertiary)] text-[var(--text-muted)]'
              }`}
              title="Remaining principal owed to Vincent Moretti"
            >
              Debt {formatCurrency(state.stats.debt)}
            </span>
          </div>
        </div>

        {/* Tips & Pinned Characters Section */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setTipsOpen((v) => !v)}
            className="w-full px-2.5 py-2 rounded-[8px] bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] flex items-center justify-between text-xs font-medium cursor-pointer transition-colors"
          >
            <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)]">
              <Lightbulb className="w-3.5 h-3.5 text-[var(--accent-warning)]" aria-hidden="true" />
              <span>Tips</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--accent-warning)] tabular-nums">
              +{world.tips.length}
              {tipsOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </span>
          </button>

          {tipsOpen && (
            <div className="p-2.5 rounded-[8px] bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-2">
              {world.tips.map((tip) => (
                <div key={tip.id} className="text-[11px] leading-relaxed border-b last:border-b-0 border-[var(--border-subtle)] pb-1.5 last:pb-0">
                  <div className="font-semibold text-[var(--accent-primary)]">{tip.title}</div>
                  <div className="text-[var(--text-secondary)]">{tip.text}</div>
                </div>
              ))}
            </div>
          )}

          {trackedNpcs.length > 0 && (
            <div className="p-2.5 rounded-[10px] bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-2">
              <button
                type="button"
                onClick={() => setCharsOpen((v) => !v)}
                className="w-full flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <span>Main Characters ({trackedNpcs.length})</span>
                {charsOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
              {charsOpen && (
                <div className="space-y-2">
                  {trackedNpcs.map(({npc, hint}) => (
                    <div
                      key={npc.id}
                      className="pt-1.5 first:pt-0 border-t first:border-t-0 border-[var(--border-subtle)] space-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                          {npc.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => onTogglePinNpc(npc.id)}
                          aria-label={`Unpin ${npc.name}`}
                          title="Unpin character"
                          className="text-[var(--text-muted)] hover:text-[var(--accent-primary)] cursor-pointer"
                        >
                          <PinOff className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="text-[11px] text-[var(--accent-primary)] leading-snug">
                        {hint}
                      </p>
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {npc.scheduleSummary.map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-tertiary)] text-[var(--text-secondary)]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Collapsible Stats Chip Grid */}
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => setStatsOpen((v) => !v)}
            className="w-full px-1 py-1 flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <span>Stats</span>
            {statsOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {statsOpen && (
            <div className="space-y-1.5">
              <div className="grid grid-cols-2 gap-1.5">
                {statsList.map((st) => (
                  <div
                    key={st.label}
                    className="px-2 py-1.5 rounded-[6px] bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-between gap-1 text-[11px] tabular-nums"
                  >
                    <span className="text-[var(--text-secondary)] truncate">{st.label}</span>
                    <span className={`font-semibold ${st.accent}`}>{st.value}</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setHelpOpen((v) => !v)}
                className="w-full px-2 py-1 rounded-[6px] text-[11px] text-[var(--text-muted)] hover:text-[var(--accent-primary)] inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <HelpCircle className="w-3 h-3" aria-hidden="true" />
                <span>What do these mean?</span>
              </button>
              {helpOpen && (
                <div className="p-2.5 rounded-[8px] bg-[var(--bg-card)] border border-[var(--border-default)] space-y-1.5 text-[11px]">
                  {STAT_HELP.map((item) => (
                    <div key={item.label}>
                      <span className="font-semibold text-[var(--accent-primary)]">{item.label}: </span>
                      <span className="text-[var(--text-secondary)]">{item.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Navigate Links */}
        <div className="space-y-1.5">
          <div className="px-1 text-xs font-semibold text-[var(--text-secondary)]">
            Navigate
          </div>
          <nav aria-label="Primary sections" className="space-y-1">
            <button
              type="button"
              onClick={() => onSelectView('location')}
              className={`w-full px-2.5 py-2 rounded-[8px] text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                activeView === 'location'
                  ? 'bg-[var(--bg-elevated)] text-[var(--accent-primary)] border border-[var(--border-default)]'
                  : 'text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] border border-transparent'
              }`}
            >
              <Home className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{currentLocation?.name ?? 'Location'}</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectView('map')}
              className={`w-full px-2.5 py-2 rounded-[8px] text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                activeView === 'map'
                  ? 'bg-[var(--bg-elevated)] text-[var(--accent-primary)] border border-[var(--border-default)]'
                  : 'text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] border border-transparent'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Travel / Map</span>
              </span>
              {inScene && (
                <span className="text-[10px] text-[var(--accent-warning)]">Locked</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onSelectView('stories')}
              className={`w-full px-2.5 py-2 rounded-[8px] text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                activeView === 'stories'
                  ? 'bg-[var(--bg-elevated)] text-[var(--accent-primary)] border border-[var(--border-default)]'
                  : 'text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] border border-transparent'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Stories</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectView('phone')}
              className={`w-full px-2.5 py-2 rounded-[8px] text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                activeView === 'phone'
                  ? 'bg-[var(--bg-elevated)] text-[var(--accent-primary)] border border-[var(--border-default)]'
                  : 'text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] border border-transparent'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Phone</span>
              </span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-[var(--accent-secondary)] text-white text-[10px] font-bold tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onSelectView('inventory')}
              className={`w-full px-2.5 py-2 rounded-[8px] text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                activeView === 'inventory'
                  ? 'bg-[var(--bg-elevated)] text-[var(--accent-primary)] border border-[var(--border-default)]'
                  : 'text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] border border-transparent'
              }`}
            >
              <Package className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Inventory</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectView('settings')}
              className={`w-full px-2.5 py-2 rounded-[8px] text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                activeView === 'settings'
                  ? 'bg-[var(--bg-elevated)] text-[var(--accent-primary)] border border-[var(--border-default)]'
                  : 'text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] border border-transparent'
              }`}
            >
              <Settings className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Settings</span>
            </button>

            <button
              type="button"
              onClick={onOpenLoadSection}
              className="w-full px-2.5 py-2 rounded-[8px] text-xs font-medium flex items-center gap-2.5 text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Save / Load</span>
            </button>
          </nav>

          {/* Character Pin Picker */}
          <div className="pt-1 flex flex-wrap gap-1">
            {Object.values(world.npcs).map((npc) => {
              const pinned = state.pinnedNpcIds.includes(npc.id);
              return (
                <button
                  key={npc.id}
                  type="button"
                  onClick={() => onTogglePinNpc(npc.id)}
                  title={pinned ? `Unpin ${npc.name}` : `Pin ${npc.name} tracker`}
                  className={`px-1.5 py-0.5 rounded text-[10px] inline-flex items-center gap-1 border cursor-pointer transition-colors ${
                    pinned
                      ? 'bg-[var(--bg-elevated)] border-[var(--border-default)] text-[var(--accent-primary)]'
                      : 'bg-transparent border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                  }`}
                >
                  <Pin className="w-2.5 h-2.5" aria-hidden="true" />
                  <span>{npc.name.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sticky Footer: Day, Time, Pass Time & Sleep */}
      <div className="p-3 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[8px] bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-center text-lg shrink-0">
            <span aria-hidden="true">{TIME_ICONS[timeSlot] ?? '🕒'}</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold tabular-nums truncate">
              {weekday}, Day {state.day}
            </div>
            <div className="text-[11px] text-[var(--accent-primary)] font-medium">
              {timeSlot}
            </div>
            <div className="text-[10px] text-[var(--text-muted)] truncate">
              {currentLocation?.name} · Rain
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            disabled={inScene}
            onClick={onPassTime}
            title={inScene ? 'Finish current scene first' : 'Advance 1 time slot'}
            className="min-h-[32px] px-2 rounded-[6px] bg-[var(--bg-card)] border border-[var(--border-default)] hover:bg-[var(--bg-elevated)] disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-medium inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
          >
            <Clock className="w-3 h-3" aria-hidden="true" />
            <span>Pass Time</span>
          </button>
          <button
            type="button"
            disabled={inScene || !isAtHome}
            onClick={onSleep}
            title={
              inScene
                ? 'Finish current scene first'
                : !isAtHome
                  ? 'Return to Your Apartment to sleep'
                  : 'Sleep until Morning (+Full Energy)'
            }
            className="min-h-[32px] px-2 rounded-[6px] bg-[var(--bg-card)] border border-[var(--border-default)] hover:bg-[var(--bg-elevated)] disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-medium inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
          >
            <Moon className="w-3 h-3" aria-hidden="true" />
            <span>Sleep</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
