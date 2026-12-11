import {
  TIME_SLOTS,
  WEEKDAYS,
  type ClothingSlot,
  type CoreStats,
  type DerivedMetrics,
  type EffectContext,
  type FlagValue,
  type GameState,
  type GameWorld,
  type NpcDefinition,
  type PhoneThread,
  type RankDefinition,
  type RankId,
  type RoomAction,
  type SaveSlotData,
  type SceneBeat,
  type SceneChoice,
  type SceneDefinition,
  type StatChangeLog,
  type TimeSlot,
  type Weekday,
} from './types';

export const SAVE_STORAGE_PREFIX = 'velvet_ledger_v2_save_';

export function cloneState(state: GameState): GameState {
  return JSON.parse(JSON.stringify(state)) as GameState;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function getTimeSlot(state: GameState): TimeSlot {
  return TIME_SLOTS[state.timeSlotIndex % TIME_SLOTS.length] ?? 'Morning';
}

export function getWeekday(day: number): Weekday {
  const index = Math.max(0, day - 1) % WEEKDAYS.length;
  return WEEKDAYS[index];
}

export function isWeekday(day: number): boolean {
  const index = Math.max(0, day - 1) % 7;
  return index < 5;
}

export function formatCurrency(amount: number): string {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

export function computeDerivedMetrics(
  state: GameState,
  world: GameWorld,
): DerivedMetrics {
  let outfitFemBonus = 0;
  let outfitAttractBonus = 0;
  let outfitSuspicionMod = 0;

  for (const clothId of Object.values(state.equipped)) {
    if (!clothId) continue;
    const item = world.clothing[clothId];
    if (!item) continue;
    outfitFemBonus += item.femBonus;
    outfitAttractBonus += item.attractBonus;
    outfitSuspicionMod += item.suspicionMod;
  }

  const presentation = clamp(state.stats.fem + outfitFemBonus, 0, 100);
  const effectiveAttract = clamp(state.stats.attract + outfitAttractBonus, 0, 100);
  const effectiveSuspicion = clamp(
    state.stats.suspicion + outfitSuspicionMod,
    0,
    100,
  );

  let styleLabel = 'Streetwear / Default';
  if (presentation >= 75) {
    styleLabel = 'Velvet Allure';
  } else if (presentation >= 55) {
    styleLabel = 'Salon Polished';
  } else if (presentation >= 35) {
    styleLabel = 'Undercover Ensemble';
  } else if (presentation >= 20) {
    styleLabel = 'Softened Silhouette';
  }

  return {
    presentation,
    outfitFemBonus,
    outfitAttractBonus,
    outfitSuspicionMod,
    effectiveSuspicion,
    effectiveAttract,
    styleLabel,
  };
}

export function interpolateText(
  text: string,
  state: GameState,
  world: GameWorld,
): string {
  const derived = computeDerivedMetrics(state, world);
  const rankTitle = world.ranks[state.rank]?.title ?? state.rank;
  const playerName =
    typeof state.flags.playerName === 'string' && state.flags.playerName.trim()
      ? state.flags.playerName.trim()
      : 'stranger';

  return text.replace(/\{\{([^}]+)\}\}/g, (_match, rawExpr: string) => {
    const [exprPart, formatPart] = rawExpr.split('|').map((s) => s.trim());
    let val: FlagValue | number | string = '';

    switch (exprPart) {
      case 'playerName':
      case 'flags.playerName':
        val = playerName;
        break;
      case 'coverName':
      case 'flags.cover_name':
        val = String(state.flags.cover_name || 'Valerie Mercer');
        break;
      case 'debt':
        val = state.stats.debt;
        break;
      case 'cash':
        val = state.stats.cash;
        break;
      case 'presentation':
        val = derived.presentation;
        break;
      case 'effectiveSuspicion':
      case 'suspicion':
        val = derived.effectiveSuspicion;
        break;
      case 'fem':
        val = state.stats.fem;
        break;
      case 'masc':
        val = state.stats.masc;
        break;
      case 'skill':
        val = state.stats.skill;
        break;
      case 'willpower':
        val = state.stats.willpower;
        break;
      case 'heat':
        val = state.stats.heat;
        break;
      case 'rankTitle':
        val = rankTitle;
        break;
      case 'day':
        val = state.day;
        break;
      case 'timeSlot':
        val = getTimeSlot(state);
        break;
      default:
        if (exprPart.startsWith('flags.')) {
          const key = exprPart.slice('flags.'.length);
          val = state.flags[key] ?? '';
        } else if (exprPart in state.flags) {
          val = state.flags[exprPart];
        }
    }

    if (formatPart === 'currency' && typeof val === 'number') {
      return formatCurrency(val);
    }
    return String(val);
  });
}

function advanceTimeOnState(state: GameState, slots = 1): void {
  if (slots <= 0) return;
  const total = state.timeSlotIndex + slots;
  const addedDays = Math.floor(total / TIME_SLOTS.length);
  state.day += addedDays;
  state.timeSlotIndex = total % TIME_SLOTS.length;
  // Subtle hygiene decay over time
  state.stats.hygiene = clamp(state.stats.hygiene - slots * 4, 0, 100);
}

function ensurePhoneThread(state: GameState, contactId: string): PhoneThread {
  if (!state.phone[contactId]) {
    state.phone[contactId] = {
      unread: 0,
      messages: [],
      pendingReplyIds: [],
    };
  }
  return state.phone[contactId];
}

function pushMessageToState(
  state: GameState,
  world: GameWorld,
  messageId: string,
): boolean {
  if (state.triggeredMessages.includes(messageId)) return false;
  const template = world.phoneMessages[messageId];
  if (!template) return false;
  state.triggeredMessages.push(messageId);
  const thread = ensurePhoneThread(state, template.contactId);
  thread.messages.push({
    id: `${messageId}_${thread.messages.length}`,
    sender: 'npc',
    text: interpolateText(template.text, state, world),
    timestamp: `Day ${state.day} · ${getTimeSlot(state)}`,
  });
  thread.unread += 1;
  thread.pendingReplyIds = [...template.replyIds];
  return true;
}

const STAT_LABELS: Record<keyof CoreStats, string> = {
  debt: 'Debt',
  cash: 'Cash',
  masc: 'Masc',
  fem: 'Fem',
  attract: 'Attract',
  energy: 'Energy',
  maxEnergy: 'Max Energy',
  hygiene: 'Hygiene',
  suspicion: 'Suspicion',
  skill: 'Skill',
  willpower: 'Willpower',
  heat: 'Heat',
  lewd: 'Lewd',
  rep: 'Rep',
};

export function createEffectContext(
  draft: GameState,
  world: GameWorld,
  changes: StatChangeLog[],
): EffectContext {
  const addDelta = (
    label: string,
    delta: string,
    tone: 'positive' | 'negative' | 'neutral' = 'neutral',
  ) => {
    changes.push({label, delta, tone});
  };

  const adjustStat = (
    key: keyof CoreStats,
    amount: number,
    customLabel?: string,
  ) => {
    if (amount === 0) return;
    const prev = draft.stats[key];
    let next = prev + amount;
    if (key === 'debt' || key === 'cash') {
      next = Math.max(0, Math.round(next));
    } else if (key === 'energy') {
      next = clamp(Math.round(next), 0, draft.stats.maxEnergy);
    } else if (key === 'maxEnergy') {
      next = clamp(Math.round(next), 60, 160);
    } else {
      next = clamp(Math.round(next), 0, 100);
    }
    draft.stats[key] = next;
    const diff = next - prev;
    if (diff === 0 && amount !== 0) return;

    const label = customLabel ?? STAT_LABELS[key];
    const isCurrency = key === 'debt' || key === 'cash';
    const deltaText = isCurrency
      ? `${diff >= 0 ? '+' : '-'}${formatCurrency(Math.abs(diff))}`
      : `${diff >= 0 ? '+' : ''}${diff}`;

    let tone: 'positive' | 'negative' | 'neutral' = 'neutral';
    if (key === 'debt' || key === 'suspicion') {
      tone = diff < 0 ? 'positive' : 'negative';
    } else if (
      key === 'cash' ||
      key === 'energy' ||
      key === 'hygiene' ||
      key === 'skill' ||
      key === 'willpower' ||
      key === 'rep' ||
      key === 'attract'
    ) {
      tone = diff > 0 ? 'positive' : 'negative';
    }
    addDelta(label, deltaText, tone);
  };

  const setStat = (key: keyof CoreStats, value: number) => {
    const prev = draft.stats[key];
    let next = Math.round(value);
    if (key === 'debt' || key === 'cash') next = Math.max(0, next);
    else if (key === 'energy') next = clamp(next, 0, draft.stats.maxEnergy);
    else if (key === 'maxEnergy') next = clamp(next, 60, 160);
    else next = clamp(next, 0, 100);
    draft.stats[key] = next;
    if (next !== prev) {
      addDelta(
        STAT_LABELS[key],
        key === 'debt' || key === 'cash' ? formatCurrency(next) : String(next),
        'neutral',
      );
    }
  };

  const setFlag = (key: string, value: FlagValue) => {
    draft.flags[key] = value;
  };

  const adjustTrust = (npcId: string, amount: number) => {
    const prev = draft.npcTrust[npcId] ?? 0;
    const next = clamp(prev + amount, -100, 100);
    draft.npcTrust[npcId] = next;
    const npcName = world.npcs[npcId]?.name ?? npcId;
    addDelta(
      `${npcName.split(' ')[0]} Trust`,
      `${amount >= 0 ? '+' : ''}${amount}`,
      amount >= 0 ? 'positive' : 'negative',
    );
  };

  const unlockLocation = (locationId: string) => {
    if (!world.locations[locationId]) return;
    if (!draft.unlockedLocationIds.includes(locationId)) {
      draft.unlockedLocationIds.push(locationId);
      addDelta('Unlocked', world.locations[locationId].name, 'positive');
    }
  };

  const setLocation = (
    locationId: string,
    subLocationId: string | null = null,
  ) => {
    if (!world.locations[locationId]) return;
    draft.currentLocationId = locationId;
    draft.selectedSubLocationId = subLocationId;
  };

  const addItem = (itemId: string, qty = 1) => {
    if (!world.items[itemId] || qty <= 0) return;
    draft.inventory[itemId] = (draft.inventory[itemId] ?? 0) + qty;
    addDelta('Item', `+${qty} ${world.items[itemId].name}`, 'positive');
  };

  const removeItem = (itemId: string, qty = 1) => {
    const cur = draft.inventory[itemId] ?? 0;
    if (cur <= 0) return;
    const next = cur - qty;
    if (next <= 0) delete draft.inventory[itemId];
    else draft.inventory[itemId] = next;
  };

  const unlockCloth = (clothId: string) => {
    if (!world.clothing[clothId]) return;
    if (!draft.wardrobe.includes(clothId)) {
      draft.wardrobe.push(clothId);
      addDelta('Wardrobe', world.clothing[clothId].name, 'positive');
    }
  };

  const equipCloth = (clothId: string) => {
    const item = world.clothing[clothId];
    if (!item) return;
    if (!draft.wardrobe.includes(clothId)) draft.wardrobe.push(clothId);
    draft.equipped[item.slot] = clothId;
  };

  const setRank = (rank: RankId) => {
    if (!world.ranks[rank] || draft.rank === rank) return;
    draft.rank = rank;
    addDelta('Rank', world.ranks[rank].title, 'positive');
  };

  const payShiftWage = () => {
    const rankDef = world.ranks[draft.rank];
    if (!rankDef) return;
    draft.shiftsCompleted += 1;
    if (rankDef.shiftPay > 0) {
      adjustStat('debt', -rankDef.shiftPay, 'Debt Paid');
    }
    if (rankDef.cashTips > 0) {
      adjustStat('cash', rankDef.cashTips, 'Pocket Tips');
    }
  };

  const advanceTime = (slots = 1) => {
    advanceTimeOnState(draft, slots);
  };

  const triggerMessage = (messageId: string) => {
    if (pushMessageToState(draft, world, messageId)) {
      const msg = world.phoneMessages[messageId];
      const sender = msg ? world.contacts[msg.contactId]?.name ?? 'Phone' : 'Phone';
      addDelta('Message', sender, 'neutral');
    }
  };

  const receiveMessage = (contactId: string, text: string) => {
    const thread = ensurePhoneThread(draft, contactId);
    thread.messages.push({
      id: `msg_${Date.now()}_${thread.messages.length}`,
      sender: 'npc',
      text: interpolateText(text, draft, world),
      timestamp: `Day ${draft.day} · ${getTimeSlot(draft)}`,
    });
    thread.unread += 1;
    const sender = world.contacts[contactId]?.name ?? contactId;
    addDelta('Message', sender, 'neutral');
  };

  const markGameOver = (reason: string) => {
    draft.gameOverReason = reason;
  };

  return {
    state: draft,
    world,
    addDelta,
    adjustStat,
    setStat,
    setFlag,
    adjustTrust,
    unlockLocation,
    setLocation,
    addItem,
    removeItem,
    unlockCloth,
    equipCloth,
    setRank,
    payShiftWage,
    advanceTime,
    triggerMessage,
    receiveMessage,
    markGameOver,
  };
}

export function createInitialState(world: GameWorld): GameState {
  const initial: GameState = {
    day: 1,
    timeSlotIndex: 0, // Morning
    stats: {...world.initialStats},
    rank: world.initialRank,
    shiftsCompleted: 0,
    currentLocationId: world.initialLocationId,
    selectedSubLocationId: world.initialSubLocationId,
    unlockedLocationIds: [...world.initialUnlockedLocations],
    equipped: {...world.initialEquipped},
    wardrobe: [...world.initialWardrobe],
    inventory: {...world.initialInventory},
    flags: {...world.initialFlags},
    npcTrust: {},
    pinnedNpcIds: [...world.initialPinnedNpcs],
    completedSceneIds: [],
    triggeredEvents: [],
    triggeredMessages: [],
    repliedPhoneIds: [],
    phone: JSON.parse(JSON.stringify(world.initialPhone)) as Record<
      string,
      PhoneThread
    >,
    activeScene: null,
    gameOverReason: null,
    lastActivity: null,
  };

  return world.startSceneId && world.scenes[world.startSceneId]
    ? startScene(initial, world.startSceneId, world)
    : initial;
}

export function getActiveSceneAndBeat(
  state: GameState,
  world: GameWorld,
): {scene: SceneDefinition; beat: SceneBeat} | null {
  if (!state.activeScene) return null;
  const scene = world.scenes[state.activeScene.sceneId];
  if (!scene) return null;
  const beat =
    scene.beats[state.activeScene.beatId] ?? scene.beats[scene.entryBeatId];
  if (!beat) return null;
  return {scene, beat};
}

function enterBeat(
  draft: GameState,
  scene: SceneDefinition,
  beatId: string,
  world: GameWorld,
  changes: StatChangeLog[],
): void {
  const beat = scene.beats[beatId];
  if (!beat) {
    if (!draft.completedSceneIds.includes(scene.id)) {
      draft.completedSceneIds.push(scene.id);
    }
    draft.activeScene = null;
    return;
  }

  draft.activeScene = {sceneId: scene.id, beatId: beat.id};
  if (beat.onEnter) {
    const ctx = createEffectContext(draft, world, changes);
    beat.onEnter(ctx);
  }
}

export function startScene(
  state: GameState,
  sceneId: string,
  world: GameWorld,
): GameState {
  const scene = world.scenes[sceneId];
  if (!scene) return state;

  const draft = cloneState(state);
  const changes: StatChangeLog[] = [];
  draft.selectedSubLocationId = null;
  enterBeat(draft, scene, scene.entryBeatId, world, changes);

  if (changes.length > 0) {
    draft.lastActivity = {
      title: scene.title,
      body: scene.summary,
      changes,
    };
  }
  return draft;
}

export function completeSceneOnDraft(
  draft: GameState,
  sceneId: string,
): void {
  if (!draft.completedSceneIds.includes(sceneId)) {
    draft.completedSceneIds.push(sceneId);
  }
  draft.activeScene = null;
}

export function advanceSceneBeat(
  state: GameState,
  world: GameWorld,
): GameState {
  const active = getActiveSceneAndBeat(state, world);
  if (!active) return state;
  const {scene, beat} = active;

  const draft = cloneState(state);
  const changes: StatChangeLog[] = [];

  if (beat.nextSceneId && world.scenes[beat.nextSceneId]) {
    if (!draft.completedSceneIds.includes(scene.id)) {
      draft.completedSceneIds.push(scene.id);
    }
    const nextScene = world.scenes[beat.nextSceneId];
    enterBeat(draft, nextScene, nextScene.entryBeatId, world, changes);
  } else if (beat.nextBeatId && scene.beats[beat.nextBeatId]) {
    enterBeat(draft, scene, beat.nextBeatId, world, changes);
  } else {
    completeSceneOnDraft(draft, scene.id);
  }

  if (changes.length > 0) {
    draft.lastActivity = {
      title: scene.title,
      body: 'Scene progressed',
      changes,
    };
  }
  return draft;
}

export function chooseSceneOption(
  state: GameState,
  choice: SceneChoice,
  world: GameWorld,
): GameState {
  const active = getActiveSceneAndBeat(state, world);
  if (!active) return state;
  const {scene} = active;

  if (choice.condition && !choice.condition(state, world)) return state;
  if (choice.lockedReason && choice.lockedReason(state, world)) return state;

  const draft = cloneState(state);
  const changes: StatChangeLog[] = [];
  const ctx = createEffectContext(draft, world, changes);

  if (choice.onChoose) {
    choice.onChoose(ctx);
  }

  if (choice.nextSceneId && world.scenes[choice.nextSceneId]) {
    if (!draft.completedSceneIds.includes(scene.id)) {
      draft.completedSceneIds.push(scene.id);
    }
    const nextScene = world.scenes[choice.nextSceneId];
    enterBeat(draft, nextScene, nextScene.entryBeatId, world, changes);
  } else if (choice.nextBeatId && scene.beats[choice.nextBeatId]) {
    enterBeat(draft, scene, choice.nextBeatId, world, changes);
  } else {
    completeSceneOnDraft(draft, scene.id);
  }

  if (changes.length > 0) {
    draft.lastActivity = {
      title: choice.label,
      body: scene.title,
      changes,
    };
  }
  return draft;
}

export function submitSceneInput(
  state: GameState,
  rawValue: string,
  world: GameWorld,
): GameState {
  const active = getActiveSceneAndBeat(state, world);
  const prompt = active?.beat.inputPrompt;
  if (!active || !prompt) return state;

  const {scene} = active;
  const trimmed = rawValue.trim() || prompt.defaultValue || 'Alex';

  const draft = cloneState(state);
  const changes: StatChangeLog[] = [];
  const ctx = createEffectContext(draft, world, changes);
  ctx.setFlag(prompt.flagKey, trimmed);
  if (prompt.onSubmit) {
    prompt.onSubmit(trimmed, ctx);
  }

  if (prompt.nextSceneId && world.scenes[prompt.nextSceneId]) {
    if (!draft.completedSceneIds.includes(scene.id)) {
      draft.completedSceneIds.push(scene.id);
    }
    const nextScene = world.scenes[prompt.nextSceneId];
    enterBeat(draft, nextScene, nextScene.entryBeatId, world, changes);
  } else if (prompt.nextBeatId && scene.beats[prompt.nextBeatId]) {
    enterBeat(draft, scene, prompt.nextBeatId, world, changes);
  } else {
    completeSceneOnDraft(draft, scene.id);
  }

  return draft;
}

export function skipActiveScene(
  state: GameState,
  world: GameWorld,
): GameState {
  let current = state;
  for (let steps = 0; steps < 25; steps++) {
    const active = getActiveSceneAndBeat(current, world);
    if (!active) break;
    const {scene, beat} = active;
    if (scene.skippable === false) break;
    if (beat.inputPrompt || (beat.choices && beat.choices.length > 0)) {
      break;
    }
    current = advanceSceneBeat(current, world);
    if (!current.activeScene || current.activeScene.sceneId !== scene.id) {
      break;
    }
  }
  return current;
}

export function canTravel(state: GameState): boolean {
  return state.activeScene === null && state.gameOverReason === null;
}

export function findArrivalSceneId(
  state: GameState,
  locationId: string,
  world: GameWorld,
): string | null {
  const matches = world.arrivalTriggers
    .filter((t) => {
      if (t.locationId !== locationId) return false;
      if (t.once && state.triggeredEvents.includes(t.id)) return false;
      return t.condition(state, world);
    })
    .sort((a, b) => b.priority - a.priority);

  return matches[0]?.id ?? null;
}

export function travelToLocation(
  state: GameState,
  locationId: string,
  world: GameWorld,
): GameState {
  const obligation = getUrgentObligation(state);
  if (obligation) {
    // Phone lock: nowhere until you open the thread
    if (obligation.id === 'phone') {
      const draft = cloneState(state);
      draft.lastActivity = {
        title: 'Phone',
        body: obligation.message,
        changes: [],
      };
      return draft;
    }
    // Meeting days: only the café is allowed
    if (obligation.allowLocationId && locationId !== obligation.allowLocationId) {
      const draft = cloneState(state);
      draft.lastActivity = {
        title: 'Not now',
        body: obligation.message,
        changes: [],
      };
      return draft;
    }
  }
  if (!canTravel(state)) return state;
  const loc = world.locations[locationId];
  if (!loc) return state;
  if (!state.unlockedLocationIds.includes(locationId)) return state;

  const draft = cloneState(state);
  const travelCost =
    locationId === state.currentLocationId ? 0 : loc.travelTime ?? 0;

  draft.currentLocationId = locationId;
  draft.selectedSubLocationId = null;

  if (travelCost > 0) {
    advanceTimeOnState(draft, travelCost);
  }

  const triggerId = findArrivalSceneId(draft, locationId, world);
  if (triggerId) {
    const trigger = world.arrivalTriggers.find((t) => t.id === triggerId);
    if (trigger) {
      if (trigger.once && !draft.triggeredEvents.includes(trigger.id)) {
        draft.triggeredEvents.push(trigger.id);
      }
      return startScene(draft, trigger.sceneId, world);
    }
  }

  draft.lastActivity = {
    title: loc.name,
    body: `Arrived at ${loc.name} (${getTimeSlot(draft)}).`,
    changes: [],
  };
  return draft;
}

export function selectSubLocation(
  state: GameState,
  subLocationId: string | null,
  world: GameWorld,
): GameState {
  if (!canTravel(state)) return state;
  if (subLocationId === null) {
    const draft = cloneState(state);
    draft.selectedSubLocationId = null;
    return draft;
  }

  const loc = world.locations[state.currentLocationId];
  const sub = loc?.subLocations.find((s) => s.id === subLocationId);
  if (!sub) return state;
  if (sub.isAvailable && !sub.isAvailable(state, world)) return state;

  const autoScene = sub.autoTriggerSceneId?.(state, world);
  if (autoScene && world.scenes[autoScene]) {
    return startScene(state, autoScene, world);
  }

  const draft = cloneState(state);
  draft.selectedSubLocationId = subLocationId;
  return draft;
}

export function getRoomActionLockReason(
  state: GameState,
  action: RoomAction,
  world: GameWorld,
): string | null {
  if (action.energyCost && state.stats.energy < action.energyCost) {
    return `Needs ${action.energyCost} Energy`;
  }
  if (action.cashCost && state.stats.cash < action.cashCost) {
    return `Needs ${formatCurrency(action.cashCost)}`;
  }
  return action.isLocked ? action.isLocked(state, world) : null;
}


export function isPhoneCheckRequired(state: GameState): boolean {
  return state.flags.must_check_phone === true;
}

export function phoneCheckBlockMessage(): string {
  return 'I should really check my phone.';
}

/** Urgent story obligations that lock the day until handled. */
export type UrgentObligation = {
  id: string;
  message: string;
  /** Travel is only allowed to this location (if set). */
  allowLocationId?: string;
  /**
   * If set, only these room action ids are allowed while at allowLocationId.
   * Everything else is blocked with `message`.
   */
  allowActionIds?: string[];
};

function flagOn(state: GameState, key: string): boolean {
  const v = state.flags[key];
  return v === true || v === 1 || v === 'true';
}

export function getUrgentObligation(state: GameState): UrgentObligation | null {
  // 1) Forced phone reads
  if (flagOn(state, 'must_check_phone')) {
    return {
      id: 'phone',
      message: phoneCheckBlockMessage(),
    };
  }

  // 2) Day 1 after dressing: must work the pizza shift (starts Mom's texts)
  if (flagOn(state, 'tut_uniform_on') && !flagOn(state, 'mom_text_started')) {
    return {
      id: 'day1_work',
      message:
        'I need to get to Harbor Slice and work my shift. Standing around the apartment won’t pay rent.',
      allowLocationId: 'pizza_job',
      allowActionIds: ['work_shift'],
    };
  }

  // 3) Mom texted but the thread isn’t finished / meeting not scheduled
  if (flagOn(state, 'mom_text_started') && !flagOn(state, 'mom_meeting_scheduled')) {
    const thread = state.phone['mom'] ?? state.phone['unknown'];
    const hasPending = (thread?.pendingReplyIds?.length ?? 0) > 0;
    return {
      id: 'phone',
      message: hasPending
        ? 'I should finish that text conversation before I do anything else.'
        : 'I should check my phone. That unknown number is still sitting there.',
    };
  }

  // 4) Scheduled café meeting day (and any day after until it happens)
  const meetingDay = Number(state.flags.mom_meeting_day ?? -1);
  if (
    flagOn(state, 'mom_meeting_scheduled') &&
    !flagOn(state, 'met_mom') &&
    meetingDay > 0 &&
    state.day >= meetingDay
  ) {
    return {
      id: 'cafe_meeting',
      message:
        'I need to meet Clara at Harborview Café today. I can’t put this off.',
      allowLocationId: 'cafe',
      allowActionIds: ['wait_corner', 'talk_clara', 'buy_coffee'],
    };
  }

  // 5) Check-in day after the loan
  const checkinDay = Number(state.flags.mom_checkin_day ?? -1);
  if (
    flagOn(state, 'signed_loan') &&
    !flagOn(state, 'mom_no_show') &&
    checkinDay > 0 &&
    state.day >= checkinDay
  ) {
    return {
      id: 'cafe_checkin',
      message:
        'Clara was supposed to meet me at the café today. I should go there now.',
      allowLocationId: 'cafe',
      allowActionIds: ['wait_corner', 'talk_clara', 'buy_coffee'],
    };
  }

  // 6) Friday Moretti deadline day — must go to the Iron Anchor
  const meetDay = Number(state.flags.moretti_meet_day ?? -1);
  if (
    flagOn(state, 'moretti_contacted') &&
    !flagOn(state, 'met_moretti') &&
    meetDay > 0 &&
    state.day >= meetDay &&
    Number(state.flags.moretti_deadline_day) > 0 &&
    state.day < Number(state.flags.moretti_deadline_day)
  ) {
    return {
      id: 'moretti_friday',
      message:
        'It’s Friday. Moretti is at the Iron Anchor. If I skip this, Saturday will not be optional.',
      allowLocationId: 'iron_anchor',
      allowActionIds: ['sit_booth'],
    };
  }

  return null;
}

export function isActionBlockedByObligation(state: GameState): boolean {
  return getUrgentObligation(state) !== null;
}

export function obligationBlockMessage(state: GameState): string {
  return getUrgentObligation(state)?.message ?? phoneCheckBlockMessage();
}

/** Rewind after missing Moretti: back to Friday morning, still able to go to the Anchor. */
export function rewindToMorettiFriday(state: GameState): GameState {
  const draft = cloneState(state);
  const friday = Number(draft.flags.moretti_meet_day ?? draft.day);
  draft.day = friday > 0 ? friday : draft.day;
  draft.timeSlotIndex = 0;
  draft.gameOverReason = null;
  draft.activeScene = null;
  draft.flags.early_bad_ending = false;
  draft.flags.met_moretti = false;
  draft.currentLocationId = 'apartment';
  draft.currentSubLocationId = 'apt_room';
  if (!draft.unlockedLocationIds.includes('iron_anchor')) {
    draft.unlockedLocationIds = [...draft.unlockedLocationIds, 'iron_anchor'];
  }
  draft.lastActivity = {
    title: 'Friday morning',
    body: 'You wake on Friday with Moretti’s deadline still ahead of you. The Iron Anchor is waiting.',
    changes: [],
  };
  return draft;
}

export function performRoomAction(
  state: GameState,
  action: RoomAction,
  world: GameWorld,
): GameState {
  if (!canTravel(state)) return state;
  const obligation = getUrgentObligation(state);
  if (obligation) {
    // Phone lock: nothing until you read the thread.
    // Location rails: only the allowed place, and optionally only specific actions.
    const atAllowed =
      obligation.allowLocationId != null &&
      state.currentLocationId === obligation.allowLocationId;
    const actionAllowed =
      !obligation.allowActionIds ||
      obligation.allowActionIds.length === 0 ||
      obligation.allowActionIds.includes(action.id);

    if (obligation.id === 'phone' || !atAllowed || !actionAllowed) {
      const draft = cloneState(state);
      draft.lastActivity = {
        title: obligation.id === 'phone' ? 'Phone' : 'Not now',
        body: obligation.message,
        changes: [],
      };
      return draft;
    }
  }
  if (action.condition && !action.condition(state, world)) return state;
  if (getRoomActionLockReason(state, action, world)) return state;

  const draft = cloneState(state);
  const changes: StatChangeLog[] = [];
  const ctx = createEffectContext(draft, world, changes);

  if (action.energyCost) {
    ctx.adjustStat('energy', -action.energyCost);
  }
  if (action.cashCost) {
    ctx.adjustStat('cash', -action.cashCost);
  }
  if (action.hygieneDelta) {
    ctx.adjustStat('hygiene', action.hygieneDelta);
  }
  if (action.timeAdvance && action.timeAdvance > 0) {
    advanceTimeOnState(draft, action.timeAdvance);
    changes.push({
      label: 'Time',
      delta: `${getWeekday(draft.day)} · ${getTimeSlot(draft)}`,
      tone: 'neutral',
    });
  }

  let customMessage: string | void = undefined;
  if (action.onPerform) {
    customMessage = action.onPerform(ctx);
  }

  // Allow onPerform to queue a cutscene via flag __startScene
  const queuedScene = draft.flags.__startScene;
  if (typeof queuedScene === 'string' && world.scenes[queuedScene]) {
    delete draft.flags.__startScene;
    const started = startScene(draft, queuedScene, world);
    if (changes.length > 0) {
      started.lastActivity = {
        title: action.label,
        body: typeof customMessage === 'string' && customMessage ? customMessage : action.subtitle,
        changes: [...changes, ...(started.lastActivity?.changes ?? [])],
      };
    }
    return started;
  }

  if (action.sceneId && world.scenes[action.sceneId]) {
    const started = startScene(draft, action.sceneId, world);
    if (changes.length > 0 && started.lastActivity) {
      started.lastActivity.changes = [
        ...changes,
        ...started.lastActivity.changes,
      ];
    }
    return started;
  }

  // Check if time advance triggered a new arrival event at current location
  const triggerId = findArrivalSceneId(draft, draft.currentLocationId, world);
  if (triggerId) {
    const trigger = world.arrivalTriggers.find((t) => t.id === triggerId);
    if (trigger) {
      if (trigger.once && !draft.triggeredEvents.includes(trigger.id)) {
        draft.triggeredEvents.push(trigger.id);
      }
      return startScene(draft, trigger.sceneId, world);
    }
  }

  draft.lastActivity = {
    title: action.label,
    body: typeof customMessage === 'string' && customMessage ? customMessage : action.subtitle,
    changes,
  };
  return draft;
}

export function passTimeSlot(
  state: GameState,
  world: GameWorld,
): GameState {
  if (!canTravel(state)) return state;
  const obligation = getUrgentObligation(state);
  if (obligation) {
    const draft = cloneState(state);
    draft.lastActivity = {
      title: obligation.id === 'phone' ? 'Phone' : 'Not now',
      body: obligation.message,
      changes: [],
    };
    return draft;
  }
  const draft = cloneState(state);
  advanceTimeOnState(draft, 1);

  const triggerId = findArrivalSceneId(draft, draft.currentLocationId, world);
  if (triggerId) {
    const trigger = world.arrivalTriggers.find((t) => t.id === triggerId);
    if (trigger) {
      if (trigger.once && !draft.triggeredEvents.includes(trigger.id)) {
        draft.triggeredEvents.push(trigger.id);
      }
      return startScene(draft, trigger.sceneId, world);
    }
  }

  draft.lastActivity = {
    title: 'Passed Time',
    body: `Clock advances to ${getWeekday(draft.day)}, Day ${draft.day} · ${getTimeSlot(draft)}.`,
    changes: [
      {label: 'Time', delta: getTimeSlot(draft), tone: 'neutral'},
      {label: 'Hygiene', delta: '-4', tone: 'negative'},
    ],
  };
  return draft;
}

export function sleepAtApartment(
  state: GameState,
  world: GameWorld,
): GameState {
  if (!canTravel(state)) return state;
  const obligation = getUrgentObligation(state);
  if (obligation) {
    const draft = cloneState(state);
    draft.lastActivity = {
      title: obligation.id === 'phone' ? 'Phone' : 'Not now',
      body: obligation.message,
      changes: [],
    };
    return draft;
  }
  const loc = world.locations[state.currentLocationId];
  if (!loc?.isHome) return state;

  const draft = cloneState(state);
  const changes: StatChangeLog[] = [];
  const ctx = createEffectContext(draft, world, changes);

  draft.day += 1;
  draft.timeSlotIndex = 0; // Morning
  ctx.setStat('energy', draft.stats.maxEnergy);
  ctx.adjustStat('willpower', 5);
  ctx.adjustStat('suspicion', -2);

  // Check if arrival trigger waits on waking up at Apartment (e.g. One Week Later)
  const triggerId = findArrivalSceneId(draft, draft.currentLocationId, world);
  if (triggerId) {
    const trigger = world.arrivalTriggers.find((t) => t.id === triggerId);
    if (trigger) {
      if (trigger.once && !draft.triggeredEvents.includes(trigger.id)) {
        draft.triggeredEvents.push(trigger.id);
      }
      return startScene(draft, trigger.sceneId, world);
    }
  }

  draft.lastActivity = {
    title: 'Slept Until Morning',
    body: `Woke up rested on ${getWeekday(draft.day)}, Day ${draft.day}.`,
    changes,
  };
  return draft;
}

export function getNpcPresenceAt(
  npc: NpcDefinition,
  state: GameState,
  locationId: string,
  world: GameWorld,
): {locationId: string; subLocationId?: string; statusText: string} | null {
  const slot = getTimeSlot(state);
  const weekday = isWeekday(state.day);
  for (const rule of npc.presence) {
    if (rule.locationId !== locationId) continue;
    if (rule.weekdaysOnly && !weekday) continue;
    if (rule.timeSlots && !rule.timeSlots.includes(slot)) continue;
    if (rule.condition && !rule.condition(state, world)) continue;
    return {
      locationId: rule.locationId,
      subLocationId: rule.subLocationId,
      statusText: rule.statusText,
    };
  }
  return null;
}

export function getNpcsAtLocation(
  state: GameState,
  locationId: string,
  world: GameWorld,
): Array<{npc: NpcDefinition; subLocationId?: string; statusText: string}> {
  const results: Array<{
    npc: NpcDefinition;
    subLocationId?: string;
    statusText: string;
  }> = [];
  for (const npc of Object.values(world.npcs)) {
    const match = getNpcPresenceAt(npc, state, locationId, world);
    if (match) {
      results.push({
        npc,
        subLocationId: match.subLocationId,
        statusText: match.statusText,
      });
    }
  }
  return results;
}

export function talkToNpc(
  state: GameState,
  npcId: string,
  world: GameWorld,
): GameState {
  if (!canTravel(state)) return state;
  const obligation = getUrgentObligation(state);
  if (obligation) {
    if (obligation.id === 'phone') {
      const draft = cloneState(state);
      draft.lastActivity = {
        title: 'Phone',
        body: obligation.message,
        changes: [],
      };
      return draft;
    }
    // On meeting days, only Clara (at the café) is a valid talk target
    if (
      (obligation.id === 'cafe_meeting' || obligation.id === 'cafe_checkin') &&
      npcId !== 'clara'
    ) {
      const draft = cloneState(state);
      draft.lastActivity = {
        title: 'Not now',
        body: obligation.message,
        changes: [],
      };
      return draft;
    }
  }
  const npc = world.npcs[npcId];
  if (!npc) return state;
  // Clara only on/after the scheduled café day (or after the Mom meeting has happened)
  if (npcId === 'clara') {
    const meetingDay = Number(state.flags.mom_meeting_day ?? 0);
    const allowed =
      state.flags.met_mom === true ||
      (meetingDay > 0 && state.day >= meetingDay);
    if (!allowed) return state;
    // Prefer the story beats over small talk when those days are due
    if (state.flags.met_mom !== true) {
      return startScene(state, 'scene_cafe_meeting', world);
    }
    if (
      state.flags.signed_loan === true &&
      state.flags.mom_no_show !== true &&
      Number(state.flags.mom_checkin_day) > 0 &&
      state.day >= Number(state.flags.mom_checkin_day)
    ) {
      return startScene(state, 'scene_cafe_no_show', world);
    }
    const pool = [
      'scene_talk_clara_a',
      'scene_talk_clara_b',
      'scene_talk_clara_c',
      'scene_talk_clara_d',
    ];
    const pick = pool[Math.floor(Math.random() * pool.length)]!;
    return startScene(state, pick, world);
  }
  return startScene(state, npc.talkSceneId, world);
}

export function togglePinNpc(state: GameState, npcId: string): GameState {
  const draft = cloneState(state);
  if (draft.pinnedNpcIds.includes(npcId)) {
    draft.pinnedNpcIds = draft.pinnedNpcIds.filter((id) => id !== npcId);
  } else {
    draft.pinnedNpcIds.push(npcId);
  }
  return draft;
}

export function getNextRank(
  state: GameState,
  world: GameWorld,
): RankDefinition | null {
  const current = world.ranks[state.rank];
  if (!current) return null;
  const ordered = Object.values(world.ranks).sort((a, b) => a.order - b.order);
  return ordered.find((r) => r.order === current.order + 1) ?? null;
}

export function canPromoteRank(state: GameState, world: GameWorld): boolean {
  const next = getNextRank(state, world);
  if (!next) return false;
  const derived = computeDerivedMetrics(state, world);
  return (
    derived.presentation >= next.minFem &&
    state.stats.skill >= next.minSkill &&
    derived.effectiveSuspicion <= next.maxSuspicion
  );
}

export function promotePlayerIfEligible(
  state: GameState,
  world: GameWorld,
): GameState {
  const next = getNextRank(state, world);
  if (!next || !canPromoteRank(state, world)) return state;

  const draft = cloneState(state);
  draft.rank = next.id;
  draft.lastActivity = {
    title: 'Promoted',
    body: `Advanced to ${next.title}.`,
    changes: [{label: 'Rank', delta: next.title, tone: 'positive'}],
  };
  return draft;
}

export function equipClothingItem(
  state: GameState,
  clothId: string,
  world: GameWorld,
): GameState {
  const item = world.clothing[clothId];
  if (!item || !state.wardrobe.includes(clothId)) return state;
  if (item.minRank) {
    const reqOrder = world.ranks[item.minRank]?.order ?? 0;
    const curOrder = world.ranks[state.rank]?.order ?? 0;
    if (curOrder < reqOrder) return state;
  }

  const draft = cloneState(state);
  draft.equipped[item.slot] = clothId;
  draft.lastActivity = {
    title: 'Equipped',
    body: item.name,
    changes: [
      ...(item.femBonus !== 0
        ? [
            {
              label: 'Fem',
              delta: `${item.femBonus > 0 ? '+' : ''}${item.femBonus}`,
              tone: 'neutral' as const,
            },
          ]
        : []),
    ],
  };
  return draft;
}

export function unequipClothingSlot(
  state: GameState,
  slot: ClothingSlot,
): GameState {
  if (!state.equipped[slot]) return state;
  const draft = cloneState(state);
  delete draft.equipped[slot];
  return draft;
}

export function equipBestSalonOutfit(
  state: GameState,
  world: GameWorld,
): GameState {
  const slots: ClothingSlot[] = [
    'head',
    'top',
    'bottom',
    'footwear',
    'lingerie',
    'accessory',
  ];
  const curOrder = world.ranks[state.rank]?.order ?? 0;
  const draft = cloneState(state);
  let changed = false;

  for (const slot of slots) {
    const candidates = draft.wardrobe
      .map((id) => world.clothing[id])
      .filter((c): c is NonNullable<typeof c> => Boolean(c && c.slot === slot))
      .filter((c) => !c.minRank || curOrder >= (world.ranks[c.minRank]?.order ?? 0))
      .sort((a, b) => b.femBonus - a.femBonus);
    if (candidates[0] && draft.equipped[slot] !== candidates[0].id) {
      draft.equipped[slot] = candidates[0].id;
      changed = true;
    }
  }

  if (!changed) return state;
  const derived = computeDerivedMetrics(draft, world);
  draft.lastActivity = {
    title: 'Salon Ensemble Equipped',
    body: `${derived.styleLabel} (${derived.presentation}/100 Presentation).`,
    changes: [
      {label: 'Presentation', delta: `${derived.presentation}/100`, tone: 'positive'},
    ],
  };
  return draft;
}

export function buyClothingItem(
  state: GameState,
  clothId: string,
  world: GameWorld,
): GameState {
  const item = world.clothing[clothId];
  if (!item || item.price === undefined) return state;
  if (state.wardrobe.includes(clothId)) return state;
  if (state.stats.cash < item.price) return state;

  const draft = cloneState(state);
  const changes: StatChangeLog[] = [];
  const ctx = createEffectContext(draft, world, changes);
  ctx.adjustStat('cash', -item.price);
  ctx.unlockCloth(clothId);
  draft.lastActivity = {
    title: 'Purchased Garment',
    body: item.name,
    changes,
  };
  return draft;
}

export function useInventoryItem(
  state: GameState,
  itemId: string,
  world: GameWorld,
): GameState {
  const qty = state.inventory[itemId] ?? 0;
  const item = world.items[itemId];
  if (qty <= 0 || !item || !item.usable) return state;

  const draft = cloneState(state);
  const changes: StatChangeLog[] = [];
  const ctx = createEffectContext(draft, world, changes);
  if (item.onUse) {
    item.onUse(ctx);
  }
  if (item.consumeOnUse !== false) {
    ctx.removeItem(itemId, 1);
  }
  draft.lastActivity = {
    title: `Used ${item.name}`,
    body: item.effectLabel ?? item.description,
    changes,
  };
  return draft;
}

export function buyInventoryItem(
  state: GameState,
  itemId: string,
  world: GameWorld,
): GameState {
  const item = world.items[itemId];
  if (!item || item.price === undefined) return state;
  if (state.stats.cash < item.price) return state;

  const draft = cloneState(state);
  const changes: StatChangeLog[] = [];
  const ctx = createEffectContext(draft, world, changes);
  ctx.adjustStat('cash', -item.price);
  ctx.addItem(itemId, 1);
  draft.lastActivity = {
    title: 'Purchased Item',
    body: item.name,
    changes,
  };
  return draft;
}

export function getTotalUnreadMessages(state: GameState): number {
  return Object.values(state.phone).reduce((sum, t) => sum + t.unread, 0);
}

export function markPhoneThreadRead(
  state: GameState,
  contactId: string,
  world?: GameWorld,
): GameState {
  const thread = state.phone[contactId];
  if (!thread) return state;
  const draft = cloneState(state);
  if (draft.phone[contactId]) {
    draft.phone[contactId].unread = 0;
  }
  // Clear forced phone only when the urgent thread no longer needs a reply
  // and the story is not waiting on a scheduled meeting from this conversation.
  if (draft.flags.must_check_phone === true) {
    const stillNeedsMomReply =
      flagOn(draft, 'mom_text_started') &&
      !flagOn(draft, 'mom_meeting_scheduled') &&
      ((draft.phone['mom']?.pendingReplyIds?.length ?? 0) > 0 ||
        (draft.phone['unknown']?.pendingReplyIds?.length ?? 0) > 0);
    if (!stillNeedsMomReply && flagOn(draft, 'mom_meeting_scheduled')) {
      draft.flags.must_check_phone = false;
    } else if (
      !stillNeedsMomReply &&
      flagOn(draft, 'moretti_contacted') &&
      contactId === 'moretti'
    ) {
      // Moretti summons: reading is enough to clear the forced open
      draft.flags.must_check_phone = false;
    } else if (!stillNeedsMomReply && !flagOn(draft, 'mom_text_started')) {
      draft.flags.must_check_phone = false;
    }
    // If Mom still needs a reply, keep the lock until they answer
  }
  return draft;
}

export function sendPhoneReply(
  state: GameState,
  contactId: string,
  replyId: string,
  world: GameWorld,
): GameState {
  const thread = state.phone[contactId];
  const reply = world.phoneReplies[replyId];
  if (!thread || !reply || !thread.pendingReplyIds.includes(replyId)) {
    return state;
  }

  const draft = cloneState(state);
  const changes: StatChangeLog[] = [];
  const ctx = createEffectContext(draft, world, changes);
  const targetThread = ensurePhoneThread(draft, contactId);

  targetThread.messages.push({
    id: `reply_${replyId}_${targetThread.messages.length}`,
    sender: 'player',
    text: interpolateText(reply.text, draft, world),
    timestamp: `Day ${draft.day} · ${getTimeSlot(draft)}`,
  });
  targetThread.pendingReplyIds = [];
  targetThread.unread = 0;

  if (!draft.repliedPhoneIds.includes(replyId)) {
    draft.repliedPhoneIds.push(replyId);
  }
  if (reply.onSelect) {
    reply.onSelect(ctx);
  }
  if (reply.npcFollowUp) {
    targetThread.messages.push({
      id: `followup_${replyId}_${targetThread.messages.length}`,
      sender: 'npc',
      text: interpolateText(reply.npcFollowUp, draft, world),
      timestamp: `Day ${draft.day} · ${getTimeSlot(draft)}`,
    });
  }

  if (changes.length > 0) {
    draft.lastActivity = {
      title: `Replied to ${world.contacts[contactId]?.name ?? contactId}`,
      body: reply.label,
      changes,
    };
  }
  return draft;
}

export function sendCustomPhoneMessage(
  state: GameState,
  contactId: string,
  text: string,
  world: GameWorld,
): GameState {
  const trimmed = text.trim();
  if (!trimmed) return state;
  const draft = cloneState(state);
  const thread = ensurePhoneThread(draft, contactId);
  thread.messages.push({
    id: `custom_${Date.now()}_${thread.messages.length}`,
    sender: 'player',
    text: trimmed,
    timestamp: `Day ${draft.day} · ${getTimeSlot(draft)}`,
  });
  thread.unread = 0;

  if (contactId === 'parent_number') {
    thread.messages.push({
      id: `sys_${Date.now()}_${thread.messages.length}`,
      sender: 'system',
      text: 'Delivery failed — this number has blocked your messages.',
      timestamp: `Day ${draft.day} · ${getTimeSlot(draft)}`,
    });
  } else if (contactId === 'moretti') {
    thread.messages.push({
      id: `auto_moretti_${Date.now()}`,
      sender: 'npc',
      text: 'Received. Do not waste daylight—get results.',
      timestamp: `Day ${draft.day} · ${getTimeSlot(draft)}`,
    });
  } else if (contactId === 'vane') {
    thread.messages.push({
      id: `auto_vane_${Date.now()}`,
      sender: 'npc',
      text:
        state.rank === 'outsider'
          ? 'Bring concerns to the service corridor before opening.'
          : 'Noted. Report on time for your rotation, Valerie.',
      timestamp: `Day ${draft.day} · ${getTimeSlot(draft)}`,
    });
  } else if (contactId === 'clara') {
    thread.messages.push({
      id: `auto_clara_${Date.now()}`,
      sender: 'npc',
      text: 'Kettle’s still warm at Harborview if you need a break from Canal Street.',
      timestamp: `Day ${draft.day} · ${getTimeSlot(draft)}`,
    });
  }
  return draft;
}

export function saveToLocalSlot(
  slotId: string,
  label: string,
  state: GameState,
  world: GameWorld,
): SaveSlotData | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  const data: SaveSlotData = {
    slotId,
    label,
    savedAt: new Date().toISOString(),
    day: state.day,
    timeSlot: getTimeSlot(state),
    locationName:
      world.locations[state.currentLocationId]?.name ?? state.currentLocationId,
    rankTitle: world.ranks[state.rank]?.title ?? state.rank,
    debt: state.stats.debt,
    cash: state.stats.cash,
    state: cloneState(state),
  };
  try {
    window.localStorage.setItem(
      `${SAVE_STORAGE_PREFIX}${slotId}`,
      JSON.stringify(data),
    );
    return data;
  } catch {
    return null;
  }
}

export function loadFromLocalSlot(slotId: string): SaveSlotData | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(`${SAVE_STORAGE_PREFIX}${slotId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SaveSlotData;
    if (!parsed || !parsed.state || typeof parsed.state.day !== 'number') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function listLocalSaveSlots(slotIds: string[]): Array<SaveSlotData | null> {
  return slotIds.map((id) => loadFromLocalSlot(id));
}

export function deleteLocalSlot(slotId: string): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  window.localStorage.removeItem(`${SAVE_STORAGE_PREFIX}${slotId}`);
}

export function exportSaveJson(
  state: GameState,
  world: GameWorld,
  label = 'Exported Save',
): string {
  const payload: SaveSlotData = {
    slotId: 'export',
    label,
    savedAt: new Date().toISOString(),
    day: state.day,
    timeSlot: getTimeSlot(state),
    locationName:
      world.locations[state.currentLocationId]?.name ?? state.currentLocationId,
    rankTitle: world.ranks[state.rank]?.title ?? state.rank,
    debt: state.stats.debt,
    cash: state.stats.cash,
    state: cloneState(state),
  };
  return JSON.stringify(payload, null, 2);
}

export function importSaveJson(rawJson: string): SaveSlotData | null {
  try {
    const parsed = JSON.parse(rawJson) as Partial<SaveSlotData>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !parsed.state ||
      typeof parsed.state.day !== 'number' ||
      !parsed.state.stats
    ) {
      return null;
    }
    return {
      slotId: 'import',
      label: parsed.label || 'Imported Save',
      savedAt: parsed.savedAt || new Date().toISOString(),
      day: parsed.day ?? parsed.state.day,
      timeSlot: parsed.timeSlot ?? 'Morning',
      locationName: parsed.locationName || 'Unknown',
      rankTitle: parsed.rankTitle || 'Indebted',
      debt: parsed.debt ?? parsed.state.stats.debt,
      cash: parsed.cash ?? parsed.state.stats.cash ?? 0,
      state: parsed.state,
    };
  } catch {
    return null;
  }
}
