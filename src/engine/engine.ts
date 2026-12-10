import {
  clamp,
  computeEffectiveMetrics,
  evaluateCondition,
  executeEffects,
  getNextEligibleRank,
  interpolateText,
} from './evaluator';
import type {
  Choice,
  ClothingSlot,
  ContentBlock,
  Passage,
  PlayerState,
  RenderedChoice,
  RenderedPassage,
  SaveSlotData,
  WorldConfig,
} from './types';

export const SAVE_STORAGE_PREFIX = 'velvet_ledger_save_';
export const SAVE_VERSION = 1;

export function createInitialState(
  world: WorldConfig,
  passages: Record<string, Passage>,
): PlayerState {
  const baseState: PlayerState = {
    currentPassageId: world.startPassageId,
    history: [world.startPassageId],
    visitedCounts: {[world.startPassageId]: 1},
    stats: {...world.initialStats},
    rank: world.initialRank,
    day: world.initialDay,
    shift: world.initialShift,
    shiftsCompleted: 0,
    equipped: {...world.initialEquipped},
    wardrobeOwned: [...world.initialWardrobe],
    inventory: {...world.initialInventory},
    flags: {...world.initialFlags},
    lastChanges: [],
  };

  const startPassage = passages[world.startPassageId];
  if (startPassage?.onEnter) {
    const {nextState} = executeEffects(startPassage.onEnter, baseState, world);
    return nextState;
  }

  return baseState;
}

function resolveBlocksToText(
  blocks: ContentBlock[],
  state: PlayerState,
  world: WorldConfig,
): string {
  const parts: string[] = [];

  for (const block of blocks) {
    if (block.type === 'text') {
      const interpolated = interpolateText(block.content, state, world);
      if (interpolated.trim()) parts.push(interpolated.trim());
    } else if (block.type === 'conditional') {
      for (const branch of block.branches) {
        if (branch.condition === null || evaluateCondition(branch.condition, state, world)) {
          const inner = resolveBlocksToText(branch.blocks, state, world);
          if (inner) parts.push(inner);
          break;
        }
      }
    }
  }

  return parts.join('\n\n');
}

export function renderPassage(
  passage: Passage,
  state: PlayerState,
  world: WorldConfig,
): RenderedPassage {
  const rawText = resolveBlocksToText(passage.blocks, state, world);
  const paragraphs = rawText
    .split(/\n{2,}/)
    .map((p) => p.replace(/\n/g, ' ').trim())
    .filter(Boolean);

  const choices: RenderedChoice[] = [];
  for (const choice of passage.choices) {
    const available = evaluateCondition(choice.condition, state, world);
    if (!available && !choice.showWhenLocked) {
      continue;
    }
    choices.push({
      choice: {
        ...choice,
        label: interpolateText(choice.label, state, world),
      },
      available,
      lockedReason: available ? undefined : choice.lockedHint ?? 'Requirements not met',
    });
  }

  return {
    id: passage.id,
    title: interpolateText(passage.title, state, world),
    location: passage.location ? interpolateText(passage.location, state, world) : undefined,
    sceneImage: passage.sceneImage,
    tags: passage.tags,
    paragraphs,
    choices,
    inputPrompt: passage.inputPrompt,
  };
}

export function applyChoice(
  state: PlayerState,
  choice: Choice,
  passages: Record<string, Passage>,
  world: WorldConfig,
): PlayerState {
  if (!evaluateCondition(choice.condition, state, world)) {
    return state;
  }

  const allChanges: string[] = [];

  // 1. Execute choice effects
  const afterChoice = executeEffects(choice.effects, state, world);
  allChanges.push(...afterChoice.changes);

  let working: PlayerState = afterChoice.nextState;

  // 2. Move to target passage
  const targetId = passages[choice.targetPassageId]
    ? choice.targetPassageId
    : state.currentPassageId;

  const visitCount = (working.visitedCounts[targetId] ?? 0) + 1;
  working = {
    ...working,
    currentPassageId: targetId,
    history: [...working.history, targetId],
    visitedCounts: {
      ...working.visitedCounts,
      [targetId]: visitCount,
    },
  };

  // 3. Execute target passage's onEnter hook
  const targetPassage = passages[targetId];
  if (targetPassage?.onEnter) {
    const afterEnter = executeEffects(targetPassage.onEnter, working, world);
    working = afterEnter.nextState;
    allChanges.push(...afterEnter.changes);
  }

  // 4. Auto-check rank promotion if flagged or eligible? Let's keep promotions explicit via promoteIfEligible() or manual promote button, so narrative beats stay tight.
  working.lastChanges = allChanges;
  return working;
}

/**
 * Properly capitalizes a name (first letter of each word uppercase, rest lowercase).
 * Handles simple multi-word names and trims whitespace.
 */
export function normalizePlayerName(raw: string): string {
  return raw
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Handles a text-input prompt submission: writes the normalized value into flags,
 * then transitions to the configured next passage (running its onEnter if any).
 */
export function applyTextInput(
  state: PlayerState,
  field: string,
  rawValue: string,
  nextPassageId: string,
  passages: Record<string, Passage>,
  world: WorldConfig,
): PlayerState {
  const normalized = normalizePlayerName(rawValue);
  if (!normalized) {
    return state; // ignore empty submissions
  }

  let working: PlayerState = {
    ...state,
    flags: {
      ...state.flags,
      [field]: normalized,
    },
    lastChanges: [`Name set to ${normalized}`],
  };

  const targetId = passages[nextPassageId] ? nextPassageId : state.currentPassageId;
  const visitCount = (working.visitedCounts[targetId] ?? 0) + 1;

  working = {
    ...working,
    currentPassageId: targetId,
    history: [...working.history, targetId],
    visitedCounts: {
      ...working.visitedCounts,
      [targetId]: visitCount,
    },
  };

  const targetPassage = passages[targetId];
  if (targetPassage?.onEnter) {
    const afterEnter = executeEffects(targetPassage.onEnter, working, world);
    working = {
      ...afterEnter.nextState,
      lastChanges: [...(working.lastChanges || []), ...afterEnter.changes],
    };
  }

  return working;
}

export function equipClothingItem(
  state: PlayerState,
  itemId: string,
  world: WorldConfig,
): PlayerState {
  const item = world.clothing[itemId];
  if (!item || !state.wardrobeOwned.includes(itemId)) return state;

  if (item.minRank) {
    const playerOrder = world.ranks[state.rank]?.order ?? 0;
    const reqOrder = world.ranks[item.minRank]?.order ?? 99;
    if (playerOrder < reqOrder) return state;
  }

  return {
    ...state,
    equipped: {
      ...state.equipped,
      [item.slot]: itemId,
    },
    lastChanges: [`Equipped ${item.name}`],
  };
}

export function unequipClothingSlot(
  state: PlayerState,
  slot: ClothingSlot,
  world: WorldConfig,
): PlayerState {
  const existingId = state.equipped[slot];
  if (!existingId) return state;
  const nextEquipped = {...state.equipped};
  delete nextEquipped[slot];
  const itemName = world.clothing[existingId]?.name ?? slot;
  return {
    ...state,
    equipped: nextEquipped,
    lastChanges: [`Removed ${itemName}`],
  };
}

export function useInventoryItem(
  state: PlayerState,
  itemId: string,
  world: WorldConfig,
): PlayerState {
  const count = state.inventory[itemId] ?? 0;
  const item = world.items[itemId];
  if (count <= 0 || !item || !item.usable) return state;

  let working = state;
  let changes: string[] = [];

  if (item.useEffect) {
    const res = executeEffects(item.useEffect, working, world);
    working = res.nextState;
    changes = res.changes;
  }

  if (item.consumeOnUse) {
    const nextInv = {...working.inventory};
    if ((nextInv[itemId] ?? 0) <= 1) delete nextInv[itemId];
    else nextInv[itemId] = nextInv[itemId] - 1;
    working = {
      ...working,
      inventory: nextInv,
    };
  }

  return {
    ...working,
    lastChanges: changes.length > 0 ? changes : [`Used ${item.name}`],
  };
}

export function promotePlayerIfEligible(
  state: PlayerState,
  world: WorldConfig,
): PlayerState {
  const nextRank = getNextEligibleRank(state, world);
  if (!nextRank) return state;
  return {
    ...state,
    rank: nextRank,
    stats: {
      ...state.stats,
      willpower: clamp(state.stats.willpower + 5, 0, 100),
    },
    lastChanges: [`Promoted to ${world.ranks[nextRank].title}`],
  };
}

// --- Save / Load Serialization & LocalStorage ---

export function buildSavePayload(
  slotId: string,
  label: string,
  state: PlayerState,
  passages: Record<string, Passage>,
  world: WorldConfig,
): SaveSlotData {
  const metrics = computeEffectiveMetrics(state, world);
  const currentPassage = passages[state.currentPassageId];
  return {
    version: SAVE_VERSION,
    slotId,
    label,
    savedAt: new Date().toISOString(),
    passageTitle: currentPassage?.title ?? state.currentPassageId,
    day: state.day,
    shift: state.shift,
    debt: state.stats.debt,
    rankTitle: metrics.rankDef.title,
    state,
  };
}

export function serializeSave(payload: SaveSlotData): string {
  return JSON.stringify(payload, null, 2);
}

export function deserializeSave(rawJson: string): SaveSlotData | null {
  try {
    const parsed = JSON.parse(rawJson) as SaveSlotData;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !parsed.state ||
      typeof parsed.state.currentPassageId !== 'string' ||
      !parsed.state.stats
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveToLocalSlot(
  slotId: string,
  label: string,
  state: PlayerState,
  passages: Record<string, Passage>,
  world: WorldConfig,
): SaveSlotData | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  const payload = buildSavePayload(slotId, label, state, passages, world);
  window.localStorage.setItem(`${SAVE_STORAGE_PREFIX}${slotId}`, serializeSave(payload));
  return payload;
}

export function loadFromLocalSlot(slotId: string): SaveSlotData | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  const raw = window.localStorage.getItem(`${SAVE_STORAGE_PREFIX}${slotId}`);
  if (!raw) return null;
  return deserializeSave(raw);
}

export function deleteLocalSlot(slotId: string): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  window.localStorage.removeItem(`${SAVE_STORAGE_PREFIX}${slotId}`);
}

export function listLocalSaveSlots(slotIds: string[]): Array<SaveSlotData | null> {
  return slotIds.map((id) => loadFromLocalSlot(id));
}
