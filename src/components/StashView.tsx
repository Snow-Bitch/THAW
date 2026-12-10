import {useState} from 'react';
import {Check, Lock, Package, Shirt, Sparkles, Wand2} from 'lucide-react';
import {computeDerivedMetrics} from '../engine/gameEngine';
import type {ClothingSlot, GameState, GameWorld} from '../engine/types';

interface StashViewProps {
  state: GameState;
  world: GameWorld;
  onEquipClothing: (clothId: string) => void;
  onUnequipSlot: (slot: ClothingSlot) => void;
  onEquipBestSalon: () => void;
  onUseItem: (itemId: string) => void;
}

const SLOT_ORDER: Array<{slot: ClothingSlot; label: string}> = [
  {slot: 'head', label: 'Headwear'},
  {slot: 'top', label: 'Top'},
  {slot: 'bottom', label: 'Bottom'},
  {slot: 'footwear', label: 'Footwear'},
  {slot: 'lingerie', label: 'Underlayer'},
  {slot: 'accessory', label: 'Accessory'},
];

export function StashView({
  state,
  world,
  onEquipClothing,
  onUnequipSlot,
  onEquipBestSalon,
  onUseItem,
}: StashViewProps) {
  const [tab, setTab] = useState<'wardrobe' | 'inventory'>('wardrobe');
  const derived = computeDerivedMetrics(state, world);
  const ownedClothes = state.wardrobe
    .map((id) => world.clothing[id])
    .filter(Boolean);
  const ownedItems = Object.entries(state.inventory)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => ({item: world.items[id], qty}))
    .filter((entry) => Boolean(entry.item));

  const equipBestFeminine = () => {
    onEquipBestSalon();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">
            Stash & Wardrobe
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Dress for The Velvet Ledger floor or use pocket consumables and intel.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-[10px] bg-[var(--bg-card)] border border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => setTab('wardrobe')}
            className={`px-3.5 py-1.5 rounded-[7px] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              tab === 'wardrobe'
                ? 'bg-[var(--accent-primary)] text-white dark:text-[#0a0a0f]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Shirt className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Wardrobe ({ownedClothes.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('inventory')}
            className={`px-3.5 py-1.5 rounded-[7px] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              tab === 'inventory'
                ? 'bg-[var(--accent-primary)] text-white dark:text-[#0a0a0f]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Package className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Satchel ({ownedItems.length})</span>
          </button>
        </div>
      </header>

      {tab === 'wardrobe' ? (
        <div className="space-y-6">
          {/* Active Ensemble Summary */}
          <section className="p-4 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-default)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
              <span className="font-semibold text-[var(--accent-primary)]">
                Equipped Outfit · {derived.styleLabel}
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <span>
                  Presentation:{' '}
                  <strong className="text-[var(--accent-secondary)]">
                    {derived.presentation}/100
                  </strong>{' '}
                  (+{derived.outfitFemBonus} outfit)
                </span>
                <span>
                  Suspicion Mod:{' '}
                  <strong className="text-[var(--accent-tertiary)]">
                    {derived.outfitSuspicionMod >= 0 ? '+' : ''}
                    {derived.outfitSuspicionMod}%
                  </strong>
                </span>
                {ownedClothes.some((c) => c.femBonus > 0 && state.equipped[c.slot] !== c.id) && (
                  <button
                    type="button"
                    onClick={equipBestFeminine}
                    className="px-2.5 py-1 rounded-[6px] bg-[var(--accent-primary)] text-white dark:text-[#0a0a0f] font-semibold inline-flex items-center gap-1 cursor-pointer hover:opacity-90"
                  >
                    <Wand2 className="w-3 h-3" aria-hidden="true" />
                    <span>Equip Salon Kit</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {SLOT_ORDER.map(({slot, label}) => {
                const equippedId = state.equipped[slot];
                const eq = equippedId ? world.clothing[equippedId] : null;
                return (
                  <div
                    key={slot}
                    className="p-2.5 rounded-[8px] bg-[var(--bg-tertiary)] border border-[var(--border-subtle)] flex flex-col justify-between gap-1.5"
                  >
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      {label}
                    </div>
                    {eq ? (
                      <>
                        <div className="text-xs font-medium text-[var(--text-primary)] leading-snug">
                          {eq.name}
                        </div>
                        <button
                          type="button"
                          onClick={() => onUnequipSlot(slot)}
                          className="text-[11px] text-left text-[var(--accent-secondary)] hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </>
                    ) : (
                      <div className="text-xs text-[var(--text-muted)] italic">
                        Empty
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Owned Garments */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ownedClothes.map((cloth) => {
              const isEquipped = state.equipped[cloth.slot] === cloth.id;
              const reqRank = cloth.minRank ? world.ranks[cloth.minRank] : null;
              const curOrder = world.ranks[state.rank]?.order ?? 0;
              const rankBlocked =
                reqRank !== null && curOrder < reqRank.order;

              return (
                <div
                  key={cloth.id}
                  className={`p-4 rounded-[12px] border flex flex-col justify-between gap-3 ${
                    isEquipped
                      ? 'bg-[var(--bg-elevated)] border-[var(--accent-primary)]'
                      : 'bg-[var(--bg-card)] border-[var(--border-subtle)]'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-[var(--text-primary)]">
                          {cloth.name}
                        </div>
                        <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                          {cloth.slot}
                        </div>
                      </div>
                      {isEquipped && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[var(--accent-primary)]/20 text-[var(--accent-primary)] inline-flex items-center gap-1">
                          <Check className="w-3 h-3" aria-hidden="true" />
                          Worn
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {cloth.description}
                    </p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                    <div className="flex flex-wrap gap-2 text-[11px] tabular-nums">
                      <span className="text-[var(--accent-secondary)]">
                        Fem {cloth.femBonus >= 0 ? `+${cloth.femBonus}` : cloth.femBonus}
                      </span>
                      <span className="text-[var(--accent-tertiary)]">
                        Susp {cloth.suspicionMod >= 0 ? `+${cloth.suspicionMod}` : cloth.suspicionMod}%
                      </span>
                      {cloth.attractBonus > 0 && (
                        <span className="text-[var(--accent-primary)]">
                          Attract +{cloth.attractBonus}
                        </span>
                      )}
                    </div>

                    {rankBlocked && reqRank ? (
                      <div className="text-[11px] text-[var(--accent-warning)] inline-flex items-center gap-1">
                        <Lock className="w-3 h-3" aria-hidden="true" />
                        <span>Requires {reqRank.title}</span>
                      </div>
                    ) : isEquipped ? (
                      <button
                        type="button"
                        onClick={() => onUnequipSlot(cloth.slot)}
                        className="w-full min-h-[34px] rounded-[8px] bg-[var(--bg-tertiary)] border border-[var(--border-default)] text-xs font-medium cursor-pointer"
                      >
                        Unequip
                      </button>
                    ) : (
                      <button
                        type="button"
                        aria-label={`Wear ${cloth.name}`}
                        onClick={() => onEquipClothing(cloth.id)}
                        className="w-full min-h-[34px] rounded-[8px] bg-[var(--accent-primary)] text-white dark:text-[#0a0a0f] text-xs font-semibold hover:opacity-90 cursor-pointer"
                      >
                        Wear Item
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ownedItems.length === 0 ? (
            <div className="col-span-full p-8 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-subtle)] text-center text-sm text-[var(--text-muted)]">
              Your satchel is currently empty.
            </div>
          ) : (
            ownedItems.map(({item, qty}) => (
              <div
                key={item.id}
                className="p-4 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-subtle)] flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-[var(--text-primary)]">
                        {item.name}
                      </div>
                      <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        {item.category}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-[var(--bg-tertiary)] text-xs font-semibold tabular-nums">
                      ×{qty}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {item.usable && (
                  <button
                    type="button"
                    onClick={() => onUseItem(item.id)}
                    className="min-h-[34px] px-3 rounded-[8px] bg-[var(--accent-tertiary)] text-white dark:text-[#0a0a0f] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-90"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Use ({item.effectLabel})</span>
                  </button>
                )}
              </div>
            ))
          )}
        </section>
      )}
    </div>
  );
}
