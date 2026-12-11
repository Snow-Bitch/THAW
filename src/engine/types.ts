export type TimeSlot = 'Morning' | 'Afternoon' | 'Evening' | 'Late Night';

export const TIME_SLOTS: TimeSlot[] = [
  'Morning',
  'Afternoon',
  'Evening',
  'Late Night',
];

export const WEEKDAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export type Weekday = (typeof WEEKDAYS)[number];

export type ClothingSlot =
  | 'head'
  | 'top'
  | 'bottom'
  | 'footwear'
  | 'lingerie'
  | 'accessory';

export type ItemCategory = 'key' | 'intel' | 'consumable' | 'gift';

export type RankId =
  | 'outsider'
  | 'bartender'
  | 'server'
  | 'dealer'
  | 'hostess';

export type MainView =
  | 'location'
  | 'map'
  | 'stories'
  | 'phone'
  | 'inventory'
  | 'wardrobe'
  | 'settings';

export type FlagValue = string | number | boolean;

export interface CoreStats {
  debt: number;
  cash: number;
  masc: number;
  fem: number;
  attract: number;
  energy: number;
  maxEnergy: number;
  hygiene: number;
  suspicion: number;
  skill: number;
  willpower: number;
  heat: number;
  lewd: number;
  rep: number;
}

export interface DerivedMetrics {
  presentation: number;
  outfitFemBonus: number;
  outfitAttractBonus: number;
  outfitSuspicionMod: number;
  effectiveSuspicion: number;
  effectiveAttract: number;
  styleLabel: string;
}

export interface RankDefinition {
  id: RankId;
  title: string;
  order: number;
  shiftPay: number;
  cashTips: number;
  minFem: number;
  minSkill: number;
  maxSuspicion: number;
  description: string;
  perks: string[];
}

export interface ClothingItem {
  id: string;
  name: string;
  slot: ClothingSlot;
  femBonus: number;
  mascMod: number;
  attractBonus: number;
  suspicionMod: number;
  price?: number;
  minRank?: RankId;
  description: string;
  tags: string[];
}

export interface InventoryItem {
  id: string;
  name: string;
  category: ItemCategory;
  description: string;
  price?: number;
  usable?: boolean;
  consumeOnUse?: boolean;
  effectLabel?: string;
  onUse?: (ctx: EffectContext) => void;
}

export interface PhoneMessageEntry {
  id: string;
  sender: 'npc' | 'player' | 'system';
  text: string;
  timestamp: string;
}

export interface PhoneThread {
  unread: number;
  messages: PhoneMessageEntry[];
  pendingReplyIds: string[];
}

export interface PhoneContact {
  id: string;
  name: string;
  role: string;
  avatarInitial: string;
  accentColor: string;
}

export interface PhoneMessageTemplate {
  id: string;
  contactId: string;
  text: string;
  replyIds: string[];
}

export interface PhoneReplyOption {
  id: string;
  label: string;
  text: string;
  condition?: (state: GameState, world: GameWorld) => boolean;
  onSelect?: (ctx: EffectContext) => void;
  npcFollowUp?: string;
}

export interface NpcPresenceRule {
  locationId: string;
  subLocationId?: string;
  timeSlots?: TimeSlot[];
  weekdaysOnly?: boolean;
  condition?: (state: GameState, world: GameWorld) => boolean;
  statusText: string;
}

export interface NpcDefinition {
  id: string;
  name: string;
  role: string;
  initial: string;
  accentColor: string;
  bio: string;
  scheduleSummary: string[];
  talkSceneId: string;
  presence: NpcPresenceRule[];
  getQuestHint: (state: GameState, world: GameWorld) => string | null;
}

export interface DistrictDefinition {
  id: string;
  name: string;
  tagline: string;
  order: number;
}

export interface RoomAction {
  id: string;
  label: string;
  subtitle: string;
  energyCost?: number;
  cashCost?: number;
  timeAdvance?: number;
  hygieneDelta?: number;
  condition?: (state: GameState, world: GameWorld) => boolean;
  isLocked?: (state: GameState, world: GameWorld) => string | null;
  sceneId?: string;
  onPerform?: (ctx: EffectContext) => string | void;
}

export interface SubLocationDefinition {
  id: string;
  locationId: string;
  name: string;
  subtitle: string;
  lockedSubtitle?: string;
  isAvailable?: (state: GameState, world: GameWorld) => boolean;
  autoTriggerSceneId?: (state: GameState, world: GameWorld) => string | null;
  hasEventBadge?: (state: GameState, world: GameWorld) => boolean;
  actions: RoomAction[];
}

export interface LocationDefinition {
  id: string;
  districtId: string;
  name: string;
  subtitle: string;
  description: string;
  travelTime?: number;
  unlockHint?: string;
  isHome?: boolean;
  subLocations: SubLocationDefinition[];
}

export interface SceneChoice {
  id: string;
  label: string;
  hint?: string;
  nextBeatId?: string;
  nextSceneId?: string;
  condition?: (state: GameState, world: GameWorld) => boolean;
  lockedReason?: (state: GameState, world: GameWorld) => string | null;
  onChoose?: (ctx: EffectContext) => void;
}

export interface SceneInputPrompt {
  flagKey: string;
  label: string;
  placeholder: string;
  buttonLabel: string;
  defaultValue?: string;
  nextBeatId?: string;
  nextSceneId?: string;
  onSubmit?: (value: string, ctx: EffectContext) => void;
}

export interface SceneBeat {
  id: string;
  speakerId?: string;
  speakerName?: string;
  speakerRole?: string;
  locationLabel?: string;
  image?: string;
  paragraphs: string[] | ((state: GameState, world: GameWorld) => string[]);
  onEnter?: (ctx: EffectContext) => void;
  nextBeatId?: string;
  nextSceneId?: string;
  continueLabel?: string;
  inputPrompt?: SceneInputPrompt;
  choices?: SceneChoice[];
}

export interface SceneDefinition {
  id: string;
  title: string;
  arcId?: string;
  locationId?: string;
  summary: string;
  skippable?: boolean;
  isMature?: boolean;
  entryBeatId: string;
  beats: Record<string, SceneBeat>;
}

export interface StoryArcStep {
  id: string;
  title: string;
  description: string;
  isCompleted: (state: GameState) => boolean;
  isAvailable: (state: GameState) => boolean;
  triggerLocationId?: string;
  triggerSceneId?: string;
}

export interface StoryArcDefinition {
  id: string;
  title: string;
  subtitle: string;
  steps: StoryArcStep[];
}

export interface ArrivalTrigger {
  id: string;
  locationId: string;
  sceneId: string;
  once: boolean;
  priority: number;
  condition: (state: GameState, world: GameWorld) => boolean;
}

export interface ActiveSceneState {
  sceneId: string;
  beatId: string;
}

export interface StatChangeLog {
  label: string;
  delta: string;
  tone: 'positive' | 'negative' | 'neutral';
}

export interface ActivityToast {
  title: string;
  body: string;
  changes: StatChangeLog[];
}

export interface GameState {
  day: number;
  timeSlotIndex: number;
  stats: CoreStats;
  rank: RankId;
  shiftsCompleted: number;
  currentLocationId: string;
  selectedSubLocationId: string | null;
  unlockedLocationIds: string[];
  equipped: Partial<Record<ClothingSlot, string>>;
  wardrobe: string[];
  inventory: Record<string, number>;
  flags: Record<string, FlagValue>;
  npcTrust: Record<string, number>;
  pinnedNpcIds: string[];
  completedSceneIds: string[];
  triggeredEvents: string[];
  triggeredMessages: string[];
  repliedPhoneIds: string[];
  phone: Record<string, PhoneThread>;
  activeScene: ActiveSceneState | null;
  gameOverReason: string | null;
  lastActivity: ActivityToast | null;
}

export interface EffectContext {
  state: GameState;
  world: GameWorld;
  addDelta: (label: string, delta: string, tone?: 'positive' | 'negative' | 'neutral') => void;
  adjustStat: (key: keyof CoreStats, amount: number, customLabel?: string) => void;
  setStat: (key: keyof CoreStats, value: number) => void;
  setFlag: (key: string, value: FlagValue) => void;
  adjustTrust: (npcId: string, amount: number) => void;
  unlockLocation: (locationId: string) => void;
  setLocation: (locationId: string, subLocationId?: string | null) => void;
  addItem: (itemId: string, qty?: number) => void;
  removeItem: (itemId: string, qty?: number) => void;
  unlockCloth: (clothId: string) => void;
  equipCloth: (clothId: string) => void;
  setRank: (rank: RankId) => void;
  payShiftWage: () => void;
  advanceTime: (slots?: number) => void;
  triggerMessage: (messageId: string) => void;
  receiveMessage: (contactId: string, text: string) => void;
  markGameOver: (reason: string) => void;
}

export interface GameWorld {
  title: string;
  subtitle: string;
  startSceneId: string;
  initialLocationId: string;
  initialSubLocationId: string;
  initialUnlockedLocations: string[];
  initialStats: CoreStats;
  initialRank: RankId;
  initialEquipped: Partial<Record<ClothingSlot, string>>;
  initialWardrobe: string[];
  initialInventory: Record<string, number>;
  initialFlags: Record<string, FlagValue>;
  initialPinnedNpcs: string[];
  initialPhone: Record<string, PhoneThread>;
  ranks: Record<RankId, RankDefinition>;
  districts: Record<string, DistrictDefinition>;
  locations: Record<string, LocationDefinition>;
  clothing: Record<string, ClothingItem>;
  items: Record<string, InventoryItem>;
  npcs: Record<string, NpcDefinition>;
  contacts: Record<string, PhoneContact>;
  phoneMessages: Record<string, PhoneMessageTemplate>;
  phoneReplies: Record<string, PhoneReplyOption>;
  scenes: Record<string, SceneDefinition>;
  storyArcs: StoryArcDefinition[];
  arrivalTriggers: ArrivalTrigger[];
  tips: Array<{id: string; title: string; text: string; condition?: (state: GameState) => boolean}>;
}

export interface SaveSlotData {
  slotId: string;
  label: string;
  savedAt: string;
  day: number;
  timeSlot: TimeSlot;
  locationName: string;
  rankTitle: string;
  debt: number;
  cash: number;
  state: GameState;
}
