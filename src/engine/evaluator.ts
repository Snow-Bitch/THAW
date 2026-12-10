import type {
  ClothingSlot,
  EffectiveMetrics,
  FlagValue,
  PlayerState,
  RankId,
  ShiftPeriod,
  StatKey,
  WorldConfig,
} from './types';

const SHIFT_ORDER: ShiftPeriod[] = ['Morning', 'Afternoon', 'Evening', 'Late Night'];

const STAT_KEYS: StatKey[] = [
  'debt',
  'suspicion',
  'femininity',
  'skill',
  'willpower',
  'heat',
];

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function computeEffectiveMetrics(
  state: PlayerState,
  world: WorldConfig,
): EffectiveMetrics {
  let outfitFemininityBonus = 0;
  let outfitSuspicionMod = 0;

  const slots = Object.keys(state.equipped) as ClothingSlot[];
  for (const slot of slots) {
    const itemId = state.equipped[slot];
    if (!itemId) continue;
    const item = world.clothing[itemId];
    if (!item) continue;
    outfitFemininityBonus += item.femininityBonus;
    outfitSuspicionMod += item.suspicionMod;
  }

  const baseFemininity = state.stats.femininity;
  const presentation = clamp(baseFemininity + outfitFemininityBonus, 0, 100);
  const effectiveSuspicion = clamp(state.stats.suspicion + outfitSuspicionMod, 0, 100);
  const rankDef = world.ranks[state.rank];

  return {
    presentation,
    baseFemininity,
    outfitFemininityBonus,
    outfitSuspicionMod,
    effectiveSuspicion,
    rankDef,
  };
}

// --- Safe Recursive-Descent Expression Evaluator ---

type Token =
  | {type: 'number'; value: number}
  | {type: 'string'; value: string}
  | {type: 'boolean'; value: boolean}
  | {type: 'ident'; value: string}
  | {type: 'op'; value: string}
  | {type: 'paren'; value: '(' | ')'}
  | {type: 'comma'; value: ','};

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (ch === '(' || ch === ')') {
      tokens.push({type: 'paren', value: ch});
      i++;
      continue;
    }

    if (ch === ',') {
      tokens.push({type: 'comma', value: ','});
      i++;
      continue;
    }

    // Two/Three-char operators
    const three = input.slice(i, i + 3);
    if (three === '===' || three === '!==') {
      tokens.push({type: 'op', value: three});
      i += 3;
      continue;
    }

    const two = input.slice(i, i + 2);
    if (['>=', '<=', '==', '!=', '&&', '||'].includes(two)) {
      tokens.push({type: 'op', value: two});
      i += 2;
      continue;
    }

    if (['>', '<', '!', '+', '-', '*', '/'].includes(ch)) {
      // Handle negative number literal when at start or after operator/open paren/comma
      const prev = tokens[tokens.length - 1];
      const isUnaryMinus =
        ch === '-' &&
        (!prev ||
          prev.type === 'op' ||
          prev.type === 'comma' ||
          (prev.type === 'paren' && prev.value === '('));

      if (isUnaryMinus && /[0-9]/.test(input[i + 1] ?? '')) {
        let j = i + 1;
        while (j < input.length && /[0-9.]/.test(input[j])) j++;
        tokens.push({type: 'number', value: Number(input.slice(i, j))});
        i = j;
        continue;
      }

      tokens.push({type: 'op', value: ch});
      i++;
      continue;
    }

    if (ch === '"' || ch === "'") {
      const quote = ch;
      let j = i + 1;
      let str = '';
      while (j < input.length && input[j] !== quote) {
        if (input[j] === '\\' && j + 1 < input.length) {
          str += input[j + 1];
          j += 2;
        } else {
          str += input[j];
          j++;
        }
      }
      tokens.push({type: 'string', value: str});
      i = j + 1;
      continue;
    }

    if (/[0-9]/.test(ch)) {
      let j = i;
      while (j < input.length && /[0-9.]/.test(input[j])) j++;
      tokens.push({type: 'number', value: Number(input.slice(i, j))});
      i = j;
      continue;
    }

    if (/[a-zA-Z_]/.test(ch)) {
      let j = i;
      while (j < input.length && /[a-zA-Z0-9_.]/.test(input[j])) j++;
      const word = input.slice(i, j);
      if (word === 'true') {
        tokens.push({type: 'boolean', value: true});
      } else if (word === 'false') {
        tokens.push({type: 'boolean', value: false});
      } else if (word === 'and') {
        tokens.push({type: 'op', value: '&&'});
      } else if (word === 'or') {
        tokens.push({type: 'op', value: '||'});
      } else if (word === 'not') {
        tokens.push({type: 'op', value: '!'});
      } else {
        tokens.push({type: 'ident', value: word});
      }
      i = j;
      continue;
    }

    // Unknown char: advance safely
    i++;
  }

  return tokens;
}

type EvalValue = number | string | boolean;

function resolveIdentifier(
  name: string,
  state: PlayerState,
  world: WorldConfig,
  metrics: EffectiveMetrics,
): EvalValue {
  if (name === 'presentation') return metrics.presentation;
  if (name === 'effectiveSuspicion') return metrics.effectiveSuspicion;
  if (name === 'outfitBonus') return metrics.outfitFemininityBonus;
  if (name === 'day') return state.day;
  if (name === 'shift') return state.shift;
  if (name === 'shiftsCompleted') return state.shiftsCompleted;
  if (name === 'rank') return state.rank;
  if (name === 'rankTitle') return metrics.rankDef.title;
  if (name === 'rankOrder') return metrics.rankDef.order;
  if (name === 'location') return state.currentLocationId;

  if ((STAT_KEYS as string[]).includes(name)) {
    return state.stats[name as StatKey];
  }

  if (name.startsWith('flags.')) {
    const key = name.slice(6);
    return state.flags[key] ?? false;
  }

  if (name in state.flags) {
    return state.flags[name];
  }

  return false;
}

function callHelper(
  fnName: string,
  args: EvalValue[],
  state: PlayerState,
  world: WorldConfig,
): EvalValue {
  switch (fnName) {
    case 'hasItem': {
      const id = String(args[0] ?? '');
      const minQty = args[1] !== undefined ? Number(args[1]) : 1;
      return (state.inventory[id] ?? 0) >= minQty;
    }
    case 'itemCount': {
      const id = String(args[0] ?? '');
      return state.inventory[id] ?? 0;
    }
    case 'ownsCloth': {
      const id = String(args[0] ?? '');
      return state.wardrobeOwned.includes(id);
    }
    case 'wearing': {
      const id = String(args[0] ?? '');
      return Object.values(state.equipped).includes(id);
    }
    case 'visited': {
      const pid = String(args[0] ?? '');
      return (state.visitedCounts[pid] ?? 0) > 0;
    }
    case 'visitCount': {
      const pid = String(args[0] ?? '');
      return state.visitedCounts[pid] ?? 0;
    }
    case 'rankAtLeast': {
      const targetRank = String(args[0] ?? '') as RankId;
      const currentOrder = world.ranks[state.rank]?.order ?? 0;
      const targetOrder = world.ranks[targetRank]?.order ?? 99;
      return currentOrder >= targetOrder;
    }
    case 'canPromote': {
      const next = getNextEligibleRank(state, world);
      return next !== null;
    }
    case 'unreadCount': {
      return Object.values(state.phone).reduce((sum, t) => sum + (t?.unread ?? 0), 0);
    }
    case 'hasUnread': {
      const contactId = String(args[0] ?? '');
      return (state.phone[contactId]?.unread ?? 0) > 0;
    }
    case 'replied': {
      const replyId = String(args[0] ?? '');
      return state.sentPhoneReplies.includes(replyId);
    }
    case 'atLocation': {
      const locId = String(args[0] ?? '');
      return state.currentLocationId === locId;
    }
    case 'locationUnlocked': {
      const locId = String(args[0] ?? '');
      return (state.unlockedLocations ?? []).includes(locId);
    }
    case 'sceneTriggered': {
      const sceneId = String(args[0] ?? '');
      return (state.triggeredScenes ?? []).includes(sceneId);
    }
    case 'npcAt': {
      const npcId = String(args[0] ?? '');
      const locId = String(args[1] ?? '');
      const npc = world.npcs?.[npcId];
      if (!npc) return false;
      for (const rule of npc.presence) {
        if (!rule.condition || evaluateCondition(rule.condition, state, world)) {
          return rule.locationId === locId;
        }
      }
      return false;
    }
    default:
      return false;
  }
}

export function evaluateExpression(
  expr: string,
  state: PlayerState,
  world: WorldConfig,
): EvalValue {
  const trimmed = expr.trim();
  if (!trimmed) return true;

  const metrics = computeEffectiveMetrics(state, world);
  const tokens = tokenize(trimmed);
  let pos = 0;

  const peek = (): Token | undefined => tokens[pos];
  const consume = (): Token => tokens[pos++];

  function parseOr(): EvalValue {
    let left = parseAnd();
    while (peek()?.type === 'op' && peek()?.value === '||') {
      consume();
      const right = parseAnd();
      left = Boolean(left) || Boolean(right);
    }
    return left;
  }

  function parseAnd(): EvalValue {
    let left = parseEquality();
    while (peek()?.type === 'op' && peek()?.value === '&&') {
      consume();
      const right = parseEquality();
      left = Boolean(left) && Boolean(right);
    }
    return left;
  }

  function parseEquality(): EvalValue {
    let left = parseRelational();
    while (
      peek()?.type === 'op' &&
      ['==', '===', '!=', '!=='].includes(String(peek()?.value))
    ) {
      const op = String(consume().value);
      const right = parseRelational();
      if (op === '==' || op === '===') left = left === right;
      else left = left !== right;
    }
    return left;
  }

  function parseRelational(): EvalValue {
    let left = parseAdditive();
    while (
      peek()?.type === 'op' &&
      ['>=', '<=', '>', '<'].includes(String(peek()?.value))
    ) {
      const op = String(consume().value);
      const right = parseAdditive();
      const lNum = Number(left);
      const rNum = Number(right);
      if (op === '>=') left = lNum >= rNum;
      else if (op === '<=') left = lNum <= rNum;
      else if (op === '>') left = lNum > rNum;
      else left = lNum < rNum;
    }
    return left;
  }

  function parseAdditive(): EvalValue {
    let left = parseMultiplicative();
    while (
      peek()?.type === 'op' &&
      (peek()?.value === '+' || peek()?.value === '-')
    ) {
      const op = String(consume().value);
      const right = parseMultiplicative();
      if (op === '+') {
        left =
          typeof left === 'string' || typeof right === 'string'
            ? String(left) + String(right)
            : Number(left) + Number(right);
      } else {
        left = Number(left) - Number(right);
      }
    }
    return left;
  }

  function parseMultiplicative(): EvalValue {
    let left = parseUnary();
    while (
      peek()?.type === 'op' &&
      (peek()?.value === '*' || peek()?.value === '/')
    ) {
      const op = String(consume().value);
      const right = parseUnary();
      if (op === '*') left = Number(left) * Number(right);
      else left = Number(right) === 0 ? 0 : Number(left) / Number(right);
    }
    return left;
  }

  function parseUnary(): EvalValue {
    if (peek()?.type === 'op' && peek()?.value === '!') {
      consume();
      return !Boolean(parseUnary());
    }
    return parsePrimary();
  }

  function parsePrimary(): EvalValue {
    const tok = peek();
    if (!tok) return false;

    if (tok.type === 'paren' && tok.value === '(') {
      consume();
      const val = parseOr();
      if (peek()?.type === 'paren' && peek()?.value === ')') consume();
      return val;
    }

    if (tok.type === 'number' || tok.type === 'string' || tok.type === 'boolean') {
      consume();
      return tok.value;
    }

    if (tok.type === 'ident') {
      consume();
      // Function call
      if (peek()?.type === 'paren' && peek()?.value === '(') {
        consume();
        const args: EvalValue[] = [];
        while (peek() && !(peek()?.type === 'paren' && peek()?.value === ')')) {
          args.push(parseOr());
          if (peek()?.type === 'comma') consume();
          else break;
        }
        if (peek()?.type === 'paren' && peek()?.value === ')') consume();
        return callHelper(tok.value, args, state, world);
      }
      return resolveIdentifier(tok.value, state, world, metrics);
    }

    consume();
    return false;
  }

  return parseOr();
}

export function evaluateCondition(
  condition: string | undefined | null,
  state: PlayerState,
  world: WorldConfig,
): boolean {
  if (!condition || !condition.trim()) return true;
  return Boolean(evaluateExpression(condition, state, world));
}

export function interpolateText(
  text: string,
  state: PlayerState,
  world: WorldConfig,
): string {
  return text.replace(/\{\{([^}]+)\}\}/g, (_, rawInner: string) => {
    const [exprPart, formatPart] = rawInner.split('|').map((s) => s.trim());
    const value = evaluateExpression(exprPart, state, world);
    if (formatPart === 'currency') {
      return `$${Math.round(Number(value)).toLocaleString('en-US')}`;
    }
    if (formatPart === 'round') {
      return String(Math.round(Number(value)));
    }
    return String(value);
  });
}

// --- Effect Execution Engine ---

function parseLiteral(raw: string): FlagValue {
  const s = raw.trim();
  if (s === 'true') return true;
  if (s === 'false') return false;
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  const num = Number(s);
  if (!Number.isNaN(num) && s !== '') return num;
  return s;
}

export function getNextEligibleRank(
  state: PlayerState,
  world: WorldConfig,
): RankId | null {
  const metrics = computeEffectiveMetrics(state, world);
  const ordered = Object.values(world.ranks).sort((a, b) => a.order - b.order);
  const currentIdx = ordered.findIndex((r) => r.id === state.rank);
  if (currentIdx === -1 || currentIdx >= ordered.length - 1) return null;

  const nextRank = ordered[currentIdx + 1];
  const meetsPresentation = metrics.presentation >= nextRank.minPresentation;
  const meetsSkill = state.stats.skill >= nextRank.minSkill;
  const meetsSuspicion = metrics.effectiveSuspicion <= nextRank.maxSuspicion;

  if (meetsPresentation && meetsSkill && meetsSuspicion) {
    return nextRank.id;
  }
  return null;
}

const STAT_LABELS: Record<StatKey, string> = {
  debt: 'Debt',
  suspicion: 'Suspicion',
  femininity: 'Base Presentation',
  skill: 'Skill',
  willpower: 'Willpower',
  heat: 'Heat',
};

function splitCallArgs(raw: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuote: '"' | "'" | null = null;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (inQuote) {
      if (ch === '\\' && i + 1 < raw.length) {
        current += ch + raw[i + 1];
        i++;
        continue;
      }
      if (ch === inQuote) inQuote = null;
      current += ch;
    } else {
      if (ch === '"' || ch === "'") {
        inQuote = ch;
        current += ch;
      } else if (ch === ',') {
        if (current.trim()) result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
  }
  if (current.trim()) result.push(current.trim());
  return result;
}

export function executeEffects(
  effectsStr: string | undefined,
  state: PlayerState,
  world: WorldConfig,
): {nextState: PlayerState; changes: string[]} {
  if (!effectsStr || !effectsStr.trim()) {
    return {nextState: state, changes: []};
  }

  const clonedPhone: PlayerState['phone'] = {};
  for (const [k, v] of Object.entries(state.phone ?? {})) {
    clonedPhone[k] = {
      unread: v.unread,
      messages: [...v.messages],
      pendingReplies: [...v.pendingReplies],
    };
  }

  const next: PlayerState = {
    ...state,
    unlockedLocations: [...(state.unlockedLocations ?? [])],
    triggeredScenes: [...(state.triggeredScenes ?? [])],
    stats: {...state.stats},
    equipped: {...state.equipped},
    wardrobeOwned: [...state.wardrobeOwned],
    inventory: {...state.inventory},
    flags: {...state.flags},
    phone: clonedPhone,
    sentPhoneReplies: [...(state.sentPhoneReplies ?? [])],
    triggeredPhoneMessages: [...(state.triggeredPhoneMessages ?? [])],
  };
  const changes: string[] = [];

  const statements = effectsStr
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

  for (const stmt of statements) {
    // Function call style: addItem("id", 1), equipCloth("id"), triggerText("id"), etc.
    const fnMatch = stmt.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*\((.*)\)$/);
    if (fnMatch) {
      const fnName = fnMatch[1];
      const rawArgs = splitCallArgs(fnMatch[2]).map(parseLiteral);

      switch (fnName) {
        case 'addItem': {
          const itemId = String(rawArgs[0] ?? '');
          const qty = rawArgs[1] !== undefined ? Number(rawArgs[1]) : 1;
          if (itemId && world.items[itemId]) {
            next.inventory[itemId] = (next.inventory[itemId] ?? 0) + qty;
            changes.push(`Acquired ${world.items[itemId].name}${qty > 1 ? ` ×${qty}` : ''}`);
          }
          break;
        }
        case 'removeItem': {
          const itemId = String(rawArgs[0] ?? '');
          const qty = rawArgs[1] !== undefined ? Number(rawArgs[1]) : 1;
          if (itemId && next.inventory[itemId]) {
            const updated = next.inventory[itemId] - qty;
            if (updated <= 0) delete next.inventory[itemId];
            else next.inventory[itemId] = updated;
            const itemName = world.items[itemId]?.name ?? itemId;
            changes.push(`Used ${itemName}`);
          }
          break;
        }
        case 'unlockCloth': {
          const clothId = String(rawArgs[0] ?? '');
          if (clothId && world.clothing[clothId] && !next.wardrobeOwned.includes(clothId)) {
            next.wardrobeOwned.push(clothId);
            changes.push(`Wardrobe unlocked: ${world.clothing[clothId].name}`);
          }
          break;
        }
        case 'equipCloth': {
          const clothId = String(rawArgs[0] ?? '');
          const item = world.clothing[clothId];
          if (item) {
            if (!next.wardrobeOwned.includes(clothId)) {
              next.wardrobeOwned.push(clothId);
            }
            next.equipped[item.slot] = clothId;
            changes.push(`Equipped ${item.name}`);
          }
          break;
        }
        case 'setRank': {
          const rankId = String(rawArgs[0] ?? '') as RankId;
          if (world.ranks[rankId] && next.rank !== rankId) {
            next.rank = rankId;
            changes.push(`Promoted to ${world.ranks[rankId].title}`);
          }
          break;
        }
        case 'promoteIfEligible': {
          const eligible = getNextEligibleRank(next, world);
          if (eligible) {
            next.rank = eligible;
            changes.push(`Promoted to ${world.ranks[eligible].title}`);
          }
          break;
        }
        case 'payShiftWage': {
          const rankDef = world.ranks[next.rank];
          if (rankDef && rankDef.shiftPay > 0) {
            const paid = Math.min(next.stats.debt, rankDef.shiftPay);
            next.stats.debt = Math.max(0, next.stats.debt - rankDef.shiftPay);
            next.shiftsCompleted += 1;
            changes.push(`Shift payout: -$${paid.toLocaleString('en-US')} Debt`);
          }
          break;
        }
        case 'advanceShift': {
          const idx = SHIFT_ORDER.indexOf(next.shift);
          if (idx === SHIFT_ORDER.length - 1) {
            next.shift = SHIFT_ORDER[0];
            next.day += 1;
            changes.push(`Day ${next.day} · ${next.shift}`);
          } else {
            next.shift = SHIFT_ORDER[idx + 1];
            changes.push(`Time: Day ${next.day} · ${next.shift}`);
          }
          break;
        }
        case 'advanceDay': {
          const days = Math.max(1, Number(rawArgs[0] ?? 1) || 1);
          next.day += days;
          changes.push(days === 1 ? `Day ${next.day}` : `+${days} days · Day ${next.day}`);
          break;
        }
        case 'triggerText': {
          const msgId = String(rawArgs[0] ?? '');
          const tmpl = world.phoneMessages?.[msgId];
          if (tmpl && !next.triggeredPhoneMessages.includes(msgId)) {
            next.triggeredPhoneMessages.push(msgId);
            const existing = next.phone[tmpl.contactId] ?? {
              unread: 0,
              messages: [],
              pendingReplies: [],
            };
            existing.messages.push({
              id: `${msgId}_${existing.messages.length}`,
              sender: 'npc',
              text: interpolateText(tmpl.text, next, world),
              timestamp: `Day ${next.day} · ${next.shift}`,
            });
            existing.unread += 1;
            if (tmpl.replyIds && tmpl.replyIds.length > 0) {
              existing.pendingReplies = [...tmpl.replyIds];
            }
            next.phone[tmpl.contactId] = existing;
            const contactName = world.contacts?.[tmpl.contactId]?.name ?? tmpl.contactId;
            changes.push(`New message from ${contactName}`);
          }
          break;
        }
        case 'receiveText': {
          const contactId = String(rawArgs[0] ?? '');
          const body = String(rawArgs[1] ?? '');
          if (contactId && body) {
            const existing = next.phone[contactId] ?? {
              unread: 0,
              messages: [],
              pendingReplies: [],
            };
            existing.messages.push({
              id: `custom_${Date.now()}_${existing.messages.length}`,
              sender: 'npc',
              text: interpolateText(body, next, world),
              timestamp: `Day ${next.day} · ${next.shift}`,
            });
            existing.unread += 1;
            next.phone[contactId] = existing;
            const contactName = world.contacts?.[contactId]?.name ?? contactId;
            changes.push(`New message from ${contactName}`);
          }
          break;
        }
        case 'unlockLocation': {
          const locId = String(rawArgs[0] ?? '');
          if (locId && world.locations?.[locId] && !next.unlockedLocations.includes(locId)) {
            next.unlockedLocations.push(locId);
            changes.push(`Location unlocked: ${world.locations[locId].name}`);
          }
          break;
        }
        case 'lockLocation': {
          const locId = String(rawArgs[0] ?? '');
          if (locId) {
            next.unlockedLocations = next.unlockedLocations.filter((id) => id !== locId);
          }
          break;
        }
        case 'setLocation': {
          const locId = String(rawArgs[0] ?? '');
          if (locId && world.locations?.[locId]) {
            next.currentLocationId = locId;
          }
          break;
        }
      }
      continue;
    }

    // Assignment style: stat += N, flags.foo = true, etc.
    const assignMatch = stmt.match(
      /^([a-zA-Z_][a-zA-Z0-9_.]*)\s*(\+=|-=|=)\s*(.+)$/,
    );
    if (!assignMatch) continue;

    const target = assignMatch[1];
    const op = assignMatch[2];
    const val = parseLiteral(assignMatch[3]);

    if ((STAT_KEYS as string[]).includes(target)) {
      const statKey = target as StatKey;
      const before = next.stats[statKey];
      let after = before;
      const numVal = Number(val);

      if (op === '+=') after = before + numVal;
      else if (op === '-=') after = before - numVal;
      else after = numVal;

      if (statKey === 'debt') {
        after = Math.max(0, Math.round(after));
      } else {
        after = clamp(Math.round(after), 0, 100);
      }

      next.stats[statKey] = after;
      const delta = after - before;
      if (delta !== 0) {
        if (statKey === 'debt') {
          const sign = delta > 0 ? '+' : '-';
          changes.push(`Debt ${sign}$${Math.abs(delta).toLocaleString('en-US')}`);
        } else {
          const sign = delta > 0 ? '+' : '';
          changes.push(`${STAT_LABELS[statKey]} ${sign}${delta}`);
        }
      }
      continue;
    }

    // Flag assignment
    const flagKey = target.startsWith('flags.') ? target.slice(6) : target;
    if (op === '=') {
      next.flags[flagKey] = val;
    } else if (op === '+=' || op === '-=') {
      const curr = Number(next.flags[flagKey] ?? 0);
      const numVal = Number(val);
      next.flags[flagKey] = op === '+=' ? curr + numVal : curr - numVal;
    }
  }

  return {nextState: next, changes};
}
