export type StatKey =
  | 'debt'
  | 'suspicion'
  | 'femininity'
  | 'skill'
  | 'willpower'
  | 'heat';

export type ClothingSlot =
  | 'head'
  | 'top'
  | 'bottom'
  | 'footwear'
  | 'lingerie'
  | 'accessory';

export type RankId =
  | 'outsider'
  | 'bartender'
  | 'server'
  | 'dealer'
  | 'hostess';

export type ShiftPeriod = 'Morning' | 'Afternoon' | 'Evening' | 'Late Night';

export interface ClothingItem {
  id: string;
  name: string;
  slot: ClothingSlot;
  femininityBonus: number;
  suspicionMod: number;
  minRank?: RankId;
  description: string;
  tags: string[];
}

export type ItemCategory = 'key' | 'intel' | 'consumable' | 'personal';

export interface InventoryItem {
  id: string;
  name: string;
  category: ItemCategory;
  description: string;
  usable?: boolean;
  consumeOnUse?: boolean;
  useEffect?: string;
}

export interface RankDefinition {
  id: RankId;
  title: string;
  order: number;
  shiftPay: number;
  minPresentation: number;
  minSkill: number;
  maxSuspicion: number;
  description: string;
  perks: string[];
}

export type FlagValue = boolean | string | number;

export interface PhoneContact {
  id: string;
  name: string;
  role: string;
}

export interface PhoneMessage {
  id: string;
  sender: 'npc' | 'player';
  text: string;
  timestamp: string;
}

export interface PhoneReplyOption {
  id: string;
  label: string;
  text: string;
  condition?: string;
  effects?: string;
  npcFollowUp?: string;
}

export interface PhoneMessageTemplate {
  id: string;
  contactId: string;
  text: string;
  replyIds?: string[];
}

export interface PhoneThreadState {
  unread: number;
  messages: PhoneMessage[];
  pendingReplies: string[];
}

export interface LocationDefinition {
  id: string;
  name: string;
  district: string;
  description: string;
  hubPassageId: string;
  unlockHint?: string;
}

export interface NpcPresenceRule {
  locationId: string;
  condition?: string;
  statusText?: string;
}

export interface NpcDefinition {
  id: string;
  name: string;
  role: string;
  talkPassageId: string;
  presence: NpcPresenceRule[];
}

export interface LocationSceneDefinition {
  id: string;
  locationId: string;
  title: string;
  description: string;
  targetPassageId: string;
  condition?: string;
  autoTrigger?: boolean;
  once?: boolean;
  priority?: number;
}

export interface PlayerState {
  currentPassageId: string;
  currentLocationId: string;
  unlockedLocations: string[];
  triggeredScenes: string[];
  history: string[];
  visitedCounts: Record<string, number>;
  stats: Record<StatKey, number>;
  rank: RankId;
  day: number;
  shift: ShiftPeriod;
  shiftsCompleted: number;
  equipped: Partial<Record<ClothingSlot, string>>;
  wardrobeOwned: string[];
  inventory: Record<string, number>;
  flags: Record<string, FlagValue>;
  phone: Record<string, PhoneThreadState>;
  sentPhoneReplies: string[];
  triggeredPhoneMessages: string[];
  lastChanges: string[];
}

export type ContentBlock =
  | {
      type: 'text';
      content: string;
    }
  | {
      type: 'conditional';
      branches: Array<{
        condition: string | null; // null represents <<else>>
        blocks: ContentBlock[];
      }>;
    };

export interface Choice {
  id: string;
  label: string;
  targetPassageId: string;
  condition?: string;
  effects?: string;
  lockedHint?: string;
  showWhenLocked?: boolean;
}

export interface PassageInputPrompt {
  /** Flag key to write the entered value into (e.g. "playerName") */
  field: string;
  /** Passage to go to after the player confirms the input */
  nextPassageId: string;
  placeholder?: string;
  buttonLabel?: string;
}

export interface Passage {
  id: string;
  title: string;
  location?: string;
  locationId?: string;
  mode?: 'hub' | 'scene';
  sceneImage?: string;
  tags: string[];
  onEnter?: string;
  /** When present, the UI shows a text input instead of (or above) normal choices */
  inputPrompt?: PassageInputPrompt;
  blocks: ContentBlock[];
  choices: Choice[];
}

export interface WorldConfig {
  title: string;
  subtitle: string;
  startPassageId: string;
  initialLocationId: string;
  initialUnlockedLocations: string[];
  initialStats: Record<StatKey, number>;
  initialRank: RankId;
  initialDay: number;
  initialShift: ShiftPeriod;
  initialEquipped: Partial<Record<ClothingSlot, string>>;
  initialWardrobe: string[];
  initialInventory: Record<string, number>;
  initialFlags: Record<string, FlagValue>;
  initialPhone?: Record<string, PhoneThreadState>;
  ranks: Record<RankId, RankDefinition>;
  clothing: Record<string, ClothingItem>;
  items: Record<string, InventoryItem>;
  locations: Record<string, LocationDefinition>;
  npcs: Record<string, NpcDefinition>;
  locationScenes: Record<string, LocationSceneDefinition>;
  contacts: Record<string, PhoneContact>;
  phoneMessages: Record<string, PhoneMessageTemplate>;
  phoneReplies: Record<string, PhoneReplyOption>;
}

export interface EffectiveMetrics {
  presentation: number;
  baseFemininity: number;
  outfitFemininityBonus: number;
  outfitSuspicionMod: number;
  effectiveSuspicion: number;
  rankDef: RankDefinition;
}

export interface RenderedChoice {
  choice: Choice;
  available: boolean;
  lockedReason?: string;
}

export interface RenderedPassage {
  id: string;
  title: string;
  location?: string;
  locationId?: string;
  isInScene: boolean;
  sceneImage?: string;
  tags: string[];
  paragraphs: string[];
  choices: RenderedChoice[];
  inputPrompt?: PassageInputPrompt;
}

export interface SaveSlotData {
  version: number;
  slotId: string;
  label: string;
  savedAt: string;
  passageTitle: string;
  day: number;
  shift: ShiftPeriod;
  debt: number;
  rankTitle: string;
  state: PlayerState;
}
