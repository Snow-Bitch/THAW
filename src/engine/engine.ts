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
  LocationSceneDefinition,
  NpcDefinition,
  Passage,
  PlayerState,
  RenderedChoice,
  RenderedPassage,
  SaveSlotData,
  WorldConfig,
} from './types';

export const SAVE_STORAGE_PREFIX = 'velvet_ledger_save_';
export const SAVE_VERSION = 1;

export function isPassageInScene(passage: Passage | undefined): boolean {
  if (!passage) return true;
  if (passage.mode === 'hub') return false;
  if (passage.mode === 'scene') return true;
  if (passage.tags.includes('hub')) return false;
  return true;
}

export function canTravel(
  state: PlayerState,
  passages: Record<string, Passage>,
): boolean {
  return !isPassageInScene(passages[state.currentPassageId]);
}

function resolveLocationIdForPassage(
  passage: Passage | undefined,
  world: WorldConfig,
  fallbackLocationId: string,
): string {
  if (!passage) return fallbackLocationId;
  if (passage.locationId && world.locations?.[passage.locationId]) {
    return passage.locationId;
  }
  const hubMatch = Object.values(world.locations ?? {}).find(
    (loc) => loc.hubPassageId === passage.id,
  );
  if (hubMatch) return hubMatch.id;
  return fallbackLocationId;
}

export function createInitialState(
  world: WorldConfig,
  passages: Record<string, Passage>,
): PlayerState {
  const initialPhone: PlayerState['phone'] = {};
  if (world.initialPhone) {
    for (const [k, v] of Object.entries(world.initialPhone)) {
      initialPhone[k] = {
        unread: v.unread,
        messages: [...v.messages],
        pendingReplies: [...v.pendingReplies],
      };
    }
  }

  const startPassage = passages[world.startPassageId];
  const initialLocationId = resolveLocationIdForPassage(
    startPassage,
    world,
    world.initialLocationId,
  );

  const baseState: PlayerState = {
    currentPassageId: world.startPassageId,
    currentLocationId: initialLocationId,
    unlockedLocations: [...(world.initialUnlockedLocations ?? [])],
    triggeredScenes: [],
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
    phone: initialPhone,
    sentPhoneReplies: [],
    triggeredPhoneMessages: [],
    lastChanges: [],
  };

  let state = baseState;
  if (startPassage?.onEnter) {
    const {nextState} = executeEffects(startPassage.onEnter, state, world);
    state = nextState;
  }

  // Fire an auto-trigger location scene on new game if one is available
  // at the starting location (mirrors travelToLocation behaviour).
  const triggered = state.triggeredScenes ?? [];
  const autoScenes = Object.values(world.locationScenes ?? {})
    .filter(
      (scene) =>
        scene.locationId === state.currentLocationId &&
        Boolean(scene.autoTrigger) &&
        !(scene.once && triggered.includes(scene.id)) &&
        evaluateCondition(scene.condition, state, world),
    )
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));

  const autoScene = autoScenes[0];
  if (autoScene && passages[autoScene.targetPassageId]) {
    const withSceneFlag: PlayerState = {
      ...state,
      triggeredScenes:
        autoScene.once && !triggered.includes(autoScene.id)
          ? [...triggered, autoScene.id]
          : triggered,
    };
    return transitionToPassage(
      withSceneFlag,
      autoScene.targetPassageId,
      passages,
      world,
      [`Scene: ${autoScene.title}`],
      state.currentLocationId,
    );
  }

  return state;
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
    locationId: resolveLocationIdForPassage(passage, world, state.currentLocationId),
    isInScene: isPassageInScene(passage),
    sceneImage: passage.sceneImage,
    tags: passage.tags,
    paragraphs,
    choices,
    inputPrompt: passage.inputPrompt,
  };
}

function transitionToPassage(
  state: PlayerState,
  targetPassageId: string,
  passages: Record<string, Passage>,
  world: WorldConfig,
  initialChanges: string[] = [],
  overrideLocationId?: string,
): PlayerState {
  const targetId = passages[targetPassageId] ? targetPassageId : state.currentPassageId;
  const targetPassage = passages[targetId];
  const visitCount = (state.visitedCounts[targetId] ?? 0) + 1;
  const resolvedLocationId =
    overrideLocationId ??
    resolveLocationIdForPassage(targetPassage, world, state.currentLocationId);

  let working: PlayerState = {
    ...state,
    currentPassageId: targetId,
    currentLocationId: resolvedLocationId,
    history: [...state.history, targetId],
    visitedCounts: {
      ...state.visitedCounts,
      [targetId]: visitCount,
    },
  };

  const allChanges = [...initialChanges];

  if (targetPassage?.onEnter) {
    const afterEnter = executeEffects(targetPassage.onEnter, working, world);
    working = afterEnter.nextState;
    allChanges.push(...afterEnter.changes);
  }

  working.lastChanges = allChanges;
  return working;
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

  const afterChoice = executeEffects(choice.effects, state, world);
  return transitionToPassage(
    afterChoice.nextState,
    choice.targetPassageId,
    passages,
    world,
    afterChoice.changes,
  );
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

  const working: PlayerState = {
    ...state,
    flags: {
      ...state.flags,
      [field]: normalized,
    },
  };

  return transitionToPassage(
    working,
    nextPassageId,
    passages,
    world,
    [`Name set to ${normalized}`],
  );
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

// --- Travel, Location Scenes & NPC Dialogue System ---

export interface AvailableNpc {
  npc: NpcDefinition;
  statusText?: string;
}

export function getAvailableNpcsAtLocation(
  state: PlayerState,
  locationId: string,
  world: WorldConfig,
): AvailableNpc[] {
  const result: AvailableNpc[] = [];
  for (const npc of Object.values(world.npcs ?? {})) {
    for (const rule of npc.presence) {
      if (!rule.condition || evaluateCondition(rule.condition, state, world)) {
        if (rule.locationId === locationId) {
          result.push({npc, statusText: rule.statusText});
        }
        break;
      }
    }
  }
  return result;
}

export function getAvailableScenesAtLocation(
  state: PlayerState,
  locationId: string,
  world: WorldConfig,
  includeAuto = false,
): LocationSceneDefinition[] {
  const triggered = state.triggeredScenes ?? [];
  return Object.values(world.locationScenes ?? {})
    .filter((scene) => {
      if (scene.locationId !== locationId) return false;
      if (!includeAuto && scene.autoTrigger) return false;
      if (scene.once && triggered.includes(scene.id)) return false;
      return evaluateCondition(scene.condition, state, world);
    })
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
}

export function travelToLocation(
  state: PlayerState,
  targetLocationId: string,
  passages: Record<string, Passage>,
  world: WorldConfig,
): PlayerState {
  // Enforce: you can only travel when not currently in a scene
  if (!canTravel(state, passages)) {
    return state;
  }

  const dest = world.locations?.[targetLocationId];
  if (!dest) return state;
  if (!(state.unlockedLocations ?? []).includes(targetLocationId)) return state;
  if (state.currentLocationId === targetLocationId) return state;

  const arrivedState: PlayerState = {
    ...state,
    currentLocationId: targetLocationId,
  };

  // Check if an auto-trigger scene fires upon arriving at this location
  const triggered = arrivedState.triggeredScenes ?? [];
  const autoScenes = Object.values(world.locationScenes ?? {})
    .filter(
      (scene) =>
        scene.locationId === targetLocationId &&
        Boolean(scene.autoTrigger) &&
        !(scene.once && triggered.includes(scene.id)) &&
        evaluateCondition(scene.condition, arrivedState, world),
    )
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));

  const autoScene = autoScenes[0];
  if (autoScene && passages[autoScene.targetPassageId]) {
    const withSceneFlag: PlayerState = {
      ...arrivedState,
      triggeredScenes:
        autoScene.once && !triggered.includes(autoScene.id)
          ? [...triggered, autoScene.id]
          : triggered,
    };
    return transitionToPassage(
      withSceneFlag,
      autoScene.targetPassageId,
      passages,
      world,
      [`Arrived at ${dest.name}`, `Scene: ${autoScene.title}`],
      targetLocationId,
    );
  }

  return transitionToPassage(
    arrivedState,
    dest.hubPassageId,
    passages,
    world,
    [`Travelled to ${dest.name}`],
    targetLocationId,
  );
}

export function triggerLocationScene(
  state: PlayerState,
  sceneId: string,
  passages: Record<string, Passage>,
  world: WorldConfig,
): PlayerState {
  if (!canTravel(state, passages)) {
    return state;
  }
  const scene = world.locationScenes?.[sceneId];
  if (!scene || scene.locationId !== state.currentLocationId) return state;
  if (!passages[scene.targetPassageId]) return state;

  const triggered = state.triggeredScenes ?? [];
  if (scene.once && triggered.includes(scene.id)) return state;
  if (!evaluateCondition(scene.condition, state, world)) return state;

  const updated: PlayerState = {
    ...state,
    triggeredScenes:
      scene.once && !triggered.includes(scene.id)
        ? [...triggered, scene.id]
        : triggered,
  };

  return transitionToPassage(
    updated,
    scene.targetPassageId,
    passages,
    world,
    [`Scene: ${scene.title}`],
    scene.locationId,
  );
}

export function talkToNpc(
  state: PlayerState,
  npcId: string,
  passages: Record<string, Passage>,
  world: WorldConfig,
): PlayerState {
  if (!canTravel(state, passages)) {
    return state;
  }
  const present = getAvailableNpcsAtLocation(state, state.currentLocationId, world);
  const match = present.find((entry) => entry.npc.id === npcId);
  if (!match || !passages[match.npc.talkPassageId]) return state;

  return transitionToPassage(
    state,
    match.npc.talkPassageId,
    passages,
    world,
    [`Speaking with ${match.npc.name}`],
    state.currentLocationId,
  );
}

// --- Phone Messaging System ---

export function getTotalUnreadMessages(state: PlayerState): number {
  return Object.values(state.phone ?? {}).reduce(
    (sum, thread) => sum + (thread?.unread ?? 0),
    0,
  );
}

export function markPhoneThreadRead(
  state: PlayerState,
  contactId: string,
): PlayerState {
  const thread = state.phone?.[contactId];
  if (!thread || thread.unread === 0) return state;
  return {
    ...state,
    phone: {
      ...state.phone,
      [contactId]: {
        ...thread,
        unread: 0,
      },
    },
  };
}

export function sendPhoneReply(
  state: PlayerState,
  contactId: string,
  replyId: string,
  world: WorldConfig,
): PlayerState {
  const thread = state.phone?.[contactId];
  const reply = world.phoneReplies?.[replyId];
  if (!thread || !reply || !thread.pendingReplies.includes(replyId)) {
    return state;
  }
  if (!evaluateCondition(reply.condition, state, world)) {
    return state;
  }

  const timestamp = `Day ${state.day} · ${state.shift}`;
  const updatedMessages = [
    ...thread.messages,
    {
      id: `reply_${replyId}_${thread.messages.length}`,
      sender: 'player' as const,
      text: interpolateText(reply.text, state, world),
      timestamp,
    },
  ];

  let working: PlayerState = {
    ...state,
    phone: {
      ...state.phone,
      [contactId]: {
        unread: 0,
        messages: updatedMessages,
        pendingReplies: [],
      },
    },
    sentPhoneReplies: [...(state.sentPhoneReplies ?? []), replyId],
  };

  let changes: string[] = [`Sent message to ${world.contacts?.[contactId]?.name ?? contactId}`];

  if (reply.effects) {
    const res = executeEffects(reply.effects, working, world);
    working = res.nextState;
    changes = [...changes, ...res.changes];
  }

  if (reply.npcFollowUp) {
    const latestThread = working.phone[contactId] ?? {
      unread: 0,
      messages: [],
      pendingReplies: [],
    };
    working = {
      ...working,
      phone: {
        ...working.phone,
        [contactId]: {
          ...latestThread,
          messages: [
            ...latestThread.messages,
            {
              id: `followup_${replyId}_${latestThread.messages.length}`,
              sender: 'npc',
              text: interpolateText(reply.npcFollowUp, working, world),
              timestamp: `Day ${working.day} · ${working.shift}`,
            },
          ],
        },
      },
    };
  }

  return {
    ...working,
    lastChanges: changes,
  };
}

export function sendCustomPhoneMessage(
  state: PlayerState,
  contactId: string,
  rawText: string,
  world: WorldConfig,
): PlayerState {
  const trimmed = rawText.trim();
  if (!trimmed || !world.contacts?.[contactId]) return state;

  const existing = state.phone?.[contactId] ?? {
    unread: 0,
    messages: [],
    pendingReplies: [],
  };

  return {
    ...state,
    phone: {
      ...state.phone,
      [contactId]: {
        ...existing,
        unread: 0,
        messages: [
          ...existing.messages,
          {
            id: `custom_player_${Date.now()}_${existing.messages.length}`,
            sender: 'player',
            text: trimmed,
            timestamp: `Day ${state.day} · ${state.shift}`,
          },
        ],
      },
    },
    lastChanges: [`Sent message to ${world.contacts[contactId].name}`],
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
    // Backwards-compatible defaults for saves created before phone / location systems
    parsed.state.phone = parsed.state.phone ?? {};
    parsed.state.sentPhoneReplies = parsed.state.sentPhoneReplies ?? [];
    parsed.state.triggeredPhoneMessages = parsed.state.triggeredPhoneMessages ?? [];
    parsed.state.currentLocationId = parsed.state.currentLocationId ?? 'velvet_ledger';
    parsed.state.unlockedLocations = parsed.state.unlockedLocations ?? [
      'apartment',
      'cafe',
      'harbor_office',
      'velvet_ledger',
      'canal_arcade',
    ];
    parsed.state.triggeredScenes = parsed.state.triggeredScenes ?? [];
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
