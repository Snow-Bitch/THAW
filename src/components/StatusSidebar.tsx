import {useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  Home,
  Lock,
  MapPin,
  Moon,
  PanelLeftClose,
  Smartphone,
  Sun,
} from 'lucide-react';
import {getTotalUnreadMessages} from '../engine/engine';
import {computeEffectiveMetrics, getNextEligibleRank} from '../engine/evaluator';
import type {ClothingSlot, PlayerState, WorldConfig} from '../engine/types';

export type DossierTab = 'status' | 'wardrobe' | 'satchel';

interface StatusSidebarProps {
  state: PlayerState;
  world: WorldConfig;
  theme: 'light' | 'dark';
  inScene: boolean;
  activeTab: DossierTab;
  canGoBack: boolean;
  canGoForward: boolean;
  onTabChange: (tab: DossierTab) => void;
  onGoBack: () => void;
  onGoForward: () => void;
  onCollapseSidebar?: () => void;
  onEquipClothing: (itemId: string) => void;
  onUnequipSlot: (slot: ClothingSlot) => void;
  onUseItem: (itemId: string) => void;
  onPromoteRank: () => void;
  onOpenTravel: () => void;
  onOpenPhone: () => void;
  onOpenSaves: () => void;
  onReturnTitle: () => void;
  onToggleTheme: () => void;
}

const SLOT_LABELS: Record<ClothingSlot, string> = {
  head: 'Head',
  top: 'Top',
  bottom: 'Bottom',
  footwear: 'Footwear',
  lingerie: 'Underlayer',
  accessory: 'Accessory',
};

const SLOT_ORDER: ClothingSlot[] = [
  'top',
  'bottom',
  'footwear',
  'lingerie',
  'accessory',
  'head',
];

const CATEGORY_LABELS: Record<string, string> = {
  key: 'Key Credential',
  intel: 'Case Intel',
  consumable: 'Consumable',
  personal: 'Personal',
};

function getSuspicionTier(val: number): {label: string; barColor: string} {
  if (val >= 70) return {label: 'Critical', barColor: 'bg-[#C23B47] dark:bg-[#E06C75]'};
  if (val >= 40) return {label: 'Guarded', barColor: 'bg-[#C27D23] dark:bg-[#E5A94E]'};
  return {label: 'Low', barColor: 'bg-[#6E6E6E] dark:bg-[#8E8E8E]'};
}

export function StatusSidebar({
  state,
  world,
  theme,
  inScene,
  activeTab,
  canGoBack,
  canGoForward,
  onTabChange,
  onGoBack,
  onGoForward,
  onCollapseSidebar,
  onEquipClothing,
  onUnequipSlot,
  onUseItem,
  onPromoteRank,
  onOpenTravel,
  onOpenPhone,
  onOpenSaves,
  onReturnTitle,
  onToggleTheme,
}: StatusSidebarProps) {
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const metrics = computeEffectiveMetrics(state, world);
  const nextEligibleRankId = getNextEligibleRank(state, world);
  const unreadTotal = getTotalUnreadMessages(state);
  const currentLocationName =
    world.locations?.[state.currentLocationId]?.name ?? 'Lower Harbor';

  const orderedRanks = Object.values(world.ranks).sort((a, b) => a.order - b.order);
  const currentRankIdx = orderedRanks.findIndex((r) => r.id === state.rank);
  const nextRankDef =
    currentRankIdx >= 0 && currentRankIdx < orderedRanks.length - 1
      ? orderedRanks[currentRankIdx + 1]
      : null;

  const suspicionTier = getSuspicionTier(metrics.effectiveSuspicion);
  const inventoryEntries = Object.entries(state.inventory).filter(
    ([id, qty]) => qty > 0 && Boolean(world.items[id]),
  );

  return (
    <aside
      aria-label="Story Sidebar"
      className="h-full w-full bg-[#F0F0F0] dark:bg-[#1B1B1B] text-[#1A1A1A] dark:text-[#EEEEEE] border-r border-[#D6D6D6] dark:border-[#333333] flex flex-col"
    >
      {/* Classic SugarCube History & Toggle Row */}
      <div className="px-4 py-3 border-b border-[#DCDCDC] dark:border-[#2E2E2E] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5" role="group" aria-label="Passage History">
          <button
            type="button"
            disabled={!canGoBack}
            onClick={onGoBack}
            aria-label="Go Back"
            title="Go Back"
            className="min-h-[34px] min-w-[38px] inline-flex items-center justify-center rounded border border-[#CCCCCC] dark:border-[#3A3A3A] bg-white dark:bg-[#252525] hover:bg-[#E7E7E7] dark:hover:bg-[#323232] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={!canGoForward}
            onClick={onGoForward}
            aria-label="Go Forward"
            title="Go Forward"
            className="min-h-[34px] min-w-[38px] inline-flex items-center justify-center rounded border border-[#CCCCCC] dark:border-[#3A3A3A] bg-white dark:bg-[#252525] hover:bg-[#E7E7E7] dark:hover:bg-[#323232] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {onCollapseSidebar && (
          <button
            type="button"
            onClick={onCollapseSidebar}
            aria-label="Collapse Sidebar"
            title="Collapse Sidebar"
            className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded border border-transparent hover:border-[#CCCCCC] dark:hover:border-[#3A3A3A] hover:bg-white dark:hover:bg-[#252525] text-[#555555] dark:text-[#AAAAAA] transition-colors cursor-pointer"
          >
            <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Story Title & Primary Readout */}
      <div className="px-4 py-4 border-b border-[#DCDCDC] dark:border-[#2E2E2E] shrink-0">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-[#111111] dark:text-[#F4F4F4]">
          {world.title}
        </h2>
        <p className="mt-1 text-xs text-[#5E5E5E] dark:text-[#A3A3A3] tabular-nums">
          Day {state.day} · {state.shift} · {metrics.rankDef.title}
        </p>
        <p className="mt-0.5 text-xs text-[#2457B3] dark:text-[#78A6F5] truncate">
          {currentLocationName}
        </p>

        <div className="mt-3 pt-3 border-t border-[#E0E0E0] dark:border-[#2B2B2B] flex items-baseline justify-between gap-2">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#666666] dark:text-[#9A9A9A]">
              Debt
            </p>
            <p className="font-sans text-xl font-bold text-[#111111] dark:text-[#F5F5F5] tabular-nums">
              ${state.stats.debt.toLocaleString('en-US')}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] uppercase tracking-wider text-[#666666] dark:text-[#9A9A9A]">
              Shifts
            </p>
            <p className="font-sans text-base font-semibold text-[#1A1A1A] dark:text-[#EEEEEE] tabular-nums">
              {state.shiftsCompleted}
            </p>
          </div>
        </div>
      </div>

      {/* Segmented Dossier Tabs */}
      <div className="px-4 pt-3 shrink-0">
        <div
          role="tablist"
          aria-label="Sidebar Panels"
          className="grid grid-cols-3 gap-1 p-1 bg-[#E2E2E2] dark:bg-[#121212] rounded border border-[#D0D0D0] dark:border-[#2E2E2E]"
        >
          {(
            [
              {id: 'status', label: 'Status'},
              {id: 'wardrobe', label: `Wardrobe (${state.wardrobeOwned.length})`},
              {id: 'satchel', label: `Satchel (${inventoryEntries.length})`},
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onTabChange(tab.id)}
                className={`min-h-[32px] px-1.5 py-1 text-[11px] font-medium rounded-sm whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#2A2A2A] text-[#111111] dark:text-[#F2F2F2] shadow-xs'
                    : 'text-[#555555] dark:text-[#9E9E9E] hover:text-[#111111] dark:hover:text-[#EEEEEE]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Panel Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {activeTab === 'status' && (
          <div className="space-y-4">
            <div className="space-y-3">
              {/* Presentation */}
              <div>
                <div className="flex items-baseline justify-between text-xs mb-1">
                  <span className="font-medium text-[#222222] dark:text-[#E2E2E2]">
                    Presentation
                  </span>
                  <span className="tabular-nums font-semibold text-[#2457B3] dark:text-[#78A6F5]">
                    {metrics.presentation} / 100
                  </span>
                </div>
                <div className="h-1.5 w-full bg-[#DCDCDC] dark:bg-[#2E2E2E] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#2457B3] dark:bg-[#6897E8] transition-all duration-200"
                    style={{width: `${metrics.presentation}%`}}
                  />
                </div>
                <p className="mt-1 text-[11px] text-[#666666] dark:text-[#9A9A9A] tabular-nums">
                  Base {metrics.baseFemininity} + Outfit{' '}
                  {metrics.outfitFemininityBonus >= 0
                    ? `+${metrics.outfitFemininityBonus}`
                    : metrics.outfitFemininityBonus}
                </p>
              </div>

              {/* Suspicion */}
              <div>
                <div className="flex items-baseline justify-between text-xs mb-1">
                  <span className="font-medium text-[#222222] dark:text-[#E2E2E2]">
                    Suspicion
                  </span>
                  <span className="tabular-nums text-[#222222] dark:text-[#E2E2E2]">
                    {metrics.effectiveSuspicion} / 100 · {suspicionTier.label}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-[#DCDCDC] dark:bg-[#2E2E2E] rounded-full overflow-hidden">
                  <div
                    className={`h-full ${suspicionTier.barColor} transition-all duration-200`}
                    style={{width: `${metrics.effectiveSuspicion}%`}}
                  />
                </div>
              </div>

              {/* Craft & Skill */}
              <div>
                <div className="flex items-baseline justify-between text-xs mb-1">
                  <span className="font-medium text-[#222222] dark:text-[#E2E2E2]">
                    Craft & Skill
                  </span>
                  <span className="tabular-nums text-[#222222] dark:text-[#E2E2E2]">
                    {state.stats.skill} / 100
                  </span>
                </div>
                <div className="h-1.5 w-full bg-[#DCDCDC] dark:bg-[#2E2E2E] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#4B6B8A] dark:bg-[#7A9BB8] transition-all duration-200"
                    style={{width: `${state.stats.skill}%`}}
                  />
                </div>
              </div>

              {/* Willpower */}
              <div>
                <div className="flex items-baseline justify-between text-xs mb-1">
                  <span className="font-medium text-[#222222] dark:text-[#E2E2E2]">
                    Willpower
                  </span>
                  <span className="tabular-nums text-[#222222] dark:text-[#E2E2E2]">
                    {state.stats.willpower} / 100
                  </span>
                </div>
                <div className="h-1.5 w-full bg-[#DCDCDC] dark:bg-[#2E2E2E] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#2E7D5B] dark:bg-[#52A67D] transition-all duration-200"
                    style={{width: `${state.stats.willpower}%`}}
                  />
                </div>
              </div>

              {/* Heat */}
              <div>
                <div className="flex items-baseline justify-between text-xs mb-1">
                  <span className="font-medium text-[#222222] dark:text-[#E2E2E2]">
                    Heat & Tension
                  </span>
                  <span className="tabular-nums text-[#222222] dark:text-[#E2E2E2]">
                    {state.stats.heat} / 100
                  </span>
                </div>
                <div className="h-1.5 w-full bg-[#DCDCDC] dark:bg-[#2E2E2E] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#9D4E63] dark:bg-[#C77288] transition-all duration-200"
                    style={{width: `${state.stats.heat}%`}}
                  />
                </div>
              </div>
            </div>

            {/* Rank Section */}
            <div className="pt-3.5 border-t border-[#DCDCDC] dark:border-[#2E2E2E] space-y-2">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-semibold text-[#1A1A1A] dark:text-[#EEEEEE]">
                  {metrics.rankDef.title}
                </span>
                <span className="tabular-nums font-medium text-[#2457B3] dark:text-[#78A6F5]">
                  ${metrics.rankDef.shiftPay.toLocaleString('en-US')}/shift
                </span>
              </div>
              <p className="text-xs text-[#555555] dark:text-[#A3A3A3] leading-relaxed">
                {metrics.rankDef.description}
              </p>

              {nextRankDef && (
                <div className="pt-1 text-[11px] text-[#666666] dark:text-[#9A9A9A] space-y-0.5 tabular-nums">
                  <p className="font-medium text-[#333333] dark:text-[#CCCCCC]">
                    Next: {nextRankDef.title} (${nextRankDef.shiftPay.toLocaleString('en-US')}/shift)
                  </p>
                  <p>
                    Pres {nextRankDef.minPresentation} · Skill {nextRankDef.minSkill} · Susp ≤{' '}
                    {nextRankDef.maxSuspicion}
                  </p>
                </div>
              )}

              {nextEligibleRankId && (
                <button
                  type="button"
                  onClick={onPromoteRank}
                  className="mt-2 w-full min-h-[38px] px-3 py-1.5 bg-[#2457B3] hover:bg-[#1D4896] dark:bg-[#4F7FD4] dark:hover:bg-[#6190E3] text-white text-xs font-semibold rounded inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>Claim Promotion: {world.ranks[nextEligibleRankId].title}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}

        {activeTab === 'wardrobe' && (
          <div className="space-y-3.5">
            <div className="text-xs text-[#555555] dark:text-[#A3A3A3] flex items-center justify-between">
              <span>Outfit Bonus</span>
              <span className="tabular-nums font-semibold text-[#2457B3] dark:text-[#78A6F5]">
                +{metrics.outfitFemininityBonus} Pres ·{' '}
                {metrics.outfitSuspicionMod >= 0
                  ? `+${metrics.outfitSuspicionMod}`
                  : metrics.outfitSuspicionMod}{' '}
                Susp
              </span>
            </div>

            <div className="space-y-3 divide-y divide-[#DCDCDC] dark:divide-[#2C2C2C]">
              {SLOT_ORDER.map((slot) => {
                const equippedId = state.equipped[slot];
                const ownedForSlot = state.wardrobeOwned
                  .map((id) => world.clothing[id])
                  .filter((item) => item && item.slot === slot);

                return (
                  <div key={slot} className="pt-2.5 first:pt-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#555555] dark:text-[#9A9A9A]">
                        {SLOT_LABELS[slot]}
                      </span>
                      {equippedId && (
                        <button
                          type="button"
                          onClick={() => onUnequipSlot(slot)}
                          aria-label={`Remove ${world.clothing[equippedId]?.name ?? slot}`}
                          className="text-[11px] text-[#2457B3] dark:text-[#78A6F5] hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    {ownedForSlot.length === 0 ? (
                      <p className="text-xs text-[#777777] dark:text-[#777777] italic">
                        Nothing owned yet
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {ownedForSlot.map((item) => {
                          const isEquipped = equippedId === item.id;
                          const rankLocked =
                            item.minRank &&
                            world.ranks[state.rank].order < world.ranks[item.minRank].order;

                          return (
                            <button
                              key={item.id}
                              type="button"
                              disabled={Boolean(rankLocked) || isEquipped}
                              onClick={(e) => {
                                e.currentTarget.blur();
                                onEquipClothing(item.id);
                              }}
                              aria-label={
                                isEquipped
                                  ? `${item.name} equipped`
                                  : `Equip ${item.name}`
                              }
                              className={`w-full text-left px-2.5 py-2 rounded border text-xs transition-colors flex items-center justify-between gap-2 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2457B3] dark:focus-visible:outline-[#6897E8] ${
                                isEquipped
                                  ? 'bg-[#E9F0FC] dark:bg-[#222B3B] border-[#2457B3] dark:border-[#6897E8] text-[#111111] dark:text-[#F2F2F2]'
                                  : rankLocked
                                    ? 'bg-[#E8E8E8] dark:bg-[#161616] border-[#D8D8D8] dark:border-[#292929] text-[#888888] dark:text-[#666666] cursor-not-allowed'
                                    : 'bg-white dark:bg-[#232323] hover:bg-[#F5F7FA] dark:hover:bg-[#2C2C2C] border-[#D0D0D0] dark:border-[#363636] text-[#1A1A1A] dark:text-[#E5E5E5] cursor-pointer'
                              }`}
                            >
                              <div className="min-w-0">
                                <p className="font-medium truncate">{item.name}</p>
                                <p className="text-[11px] text-[#666666] dark:text-[#9A9A9A] tabular-nums mt-0.5">
                                  Pres +{item.femininityBonus} · Susp{' '}
                                  {item.suspicionMod >= 0
                                    ? `+${item.suspicionMod}`
                                    : item.suspicionMod}
                                  {rankLocked && item.minRank
                                    ? ` · ${world.ranks[item.minRank].title}`
                                    : ''}
                                </p>
                              </div>
                              {isEquipped && (
                                <Check
                                  className="w-3.5 h-3.5 text-[#2457B3] dark:text-[#78A6F5] shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'satchel' && (
          <div className="space-y-2.5">
            {inventoryEntries.length === 0 ? (
              <p className="text-xs text-[#666666] dark:text-[#8E8E8E] py-4 text-center">
                Your satchel is empty.
              </p>
            ) : (
              inventoryEntries.map(([itemId, qty]) => {
                const item = world.items[itemId];
                if (!item) return null;
                const isOpen = expandedItem === itemId;
                return (
                  <div
                    key={itemId}
                    className="p-2.5 rounded bg-white dark:bg-[#232323] border border-[#D4D4D4] dark:border-[#343434] space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setExpandedItem(isOpen ? null : itemId)}
                        aria-expanded={isOpen}
                        className="text-left min-w-0 flex-1 cursor-pointer"
                      >
                        <p className="text-xs font-semibold text-[#1A1A1A] dark:text-[#EEEEEE]">
                          {item.name}
                          {qty > 1 ? ` ×${qty}` : ''}
                        </p>
                        <p className="text-[11px] text-[#666666] dark:text-[#9A9A9A]">
                          {CATEGORY_LABELS[item.category] ?? item.category}
                        </p>
                      </button>

                      {item.usable && (
                        <button
                          type="button"
                          onClick={() => onUseItem(itemId)}
                          aria-label={`Use ${item.name}`}
                          className="min-h-[28px] px-2.5 py-0.5 bg-[#2457B3] hover:bg-[#1D4896] dark:bg-[#4F7FD4] dark:hover:bg-[#6190E3] text-white text-[11px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Use
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-[#4A4A4A] dark:text-[#B8B8B8] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Classic SugarCube Bottom Menu Actions */}
      <nav
        aria-label="Story Controls"
        className="p-3 border-t border-[#DCDCDC] dark:border-[#2E2E2E] space-y-1.5 shrink-0"
      >
        <button
          type="button"
          onClick={onOpenTravel}
          aria-label={inScene ? 'Open City Map (In Scene)' : 'Open City Map'}
          className="w-full min-h-[36px] px-3 py-1.5 bg-white dark:bg-[#252525] hover:bg-[#E7E7E7] dark:hover:bg-[#313131] border border-[#CCCCCC] dark:border-[#3A3A3A] rounded text-xs font-medium flex items-center justify-between gap-2 cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#2457B3] dark:text-[#78A6F5]" aria-hidden="true" />
            <span>Travel</span>
          </span>
          {inScene ? (
            <span className="inline-flex items-center gap-1 text-[11px] text-[#8A5A19] dark:text-[#D4A056]">
              <Lock className="w-3 h-3" aria-hidden="true" />
              <span>In Scene</span>
            </span>
          ) : (
            <span className="text-[11px] text-[#2457B3] dark:text-[#78A6F5]">
              Open
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenPhone}
          aria-label={unreadTotal > 0 ? `Open Phone (${unreadTotal} unread)` : 'Open Phone'}
          className="w-full min-h-[36px] px-3 py-1.5 bg-white dark:bg-[#252525] hover:bg-[#E7E7E7] dark:hover:bg-[#313131] border border-[#CCCCCC] dark:border-[#3A3A3A] rounded text-xs font-medium flex items-center justify-between gap-2 cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <Smartphone className="w-3.5 h-3.5 text-[#2457B3] dark:text-[#78A6F5]" aria-hidden="true" />
            <span>Phone</span>
          </span>
          {unreadTotal > 0 && (
            <span className="text-[11px] font-semibold text-[#2457B3] dark:text-[#78A6F5] tabular-nums">
              {unreadTotal} unread
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenSaves}
          aria-label="Open Saves Menu"
          className="w-full min-h-[36px] px-3 py-1.5 bg-white dark:bg-[#252525] hover:bg-[#E7E7E7] dark:hover:bg-[#313131] border border-[#CCCCCC] dark:border-[#3A3A3A] rounded text-xs font-medium flex items-center gap-2 cursor-pointer"
        >
          <Bookmark className="w-3.5 h-3.5 text-[#2457B3] dark:text-[#78A6F5]" aria-hidden="true" />
          <span>Saves</span>
        </button>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="min-h-[36px] px-2.5 py-1.5 bg-white dark:bg-[#252525] hover:bg-[#E7E7E7] dark:hover:bg-[#313131] border border-[#CCCCCC] dark:border-[#3A3A3A] rounded text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-[#78A6F5]" aria-hidden="true" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-[#2457B3]" aria-hidden="true" />
                <span>Dark</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onReturnTitle}
            className="min-h-[36px] px-2.5 py-1.5 bg-white dark:bg-[#252525] hover:bg-[#E7E7E7] dark:hover:bg-[#313131] border border-[#CCCCCC] dark:border-[#3A3A3A] rounded text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Home className="w-3.5 h-3.5 text-[#555555] dark:text-[#AAAAAA]" aria-hidden="true" />
            <span>Title</span>
          </button>
        </div>
      </nav>
    </aside>
  );
}
