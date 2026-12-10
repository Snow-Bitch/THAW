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

export interface PlayerState {
  currentPassageId: string;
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
  initialStats: Record<StatKey, number>;
  initialRank: RankId;
  initialDay: number;
  initialShift: ShiftPeriod;
  initialEquipped: Partial<Record<ClothingSlot, string>>;
  initialWardrobe: string[];
  initialInventory: Record<string, number>;
  initialFlags: Record<string, FlagValue>;
  ranks: Record<RankId, RankDefinition>;
  clothing: Record<string, ClothingItem>;
  items: Record<string, InventoryItem>;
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
