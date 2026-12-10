# Velvet Ledger — Interactive Fiction Engine & Authoring Guide

A modular, SugarCube-inspired browser interactive fiction engine built with a decoupled TypeScript core, Twine-like passage authoring, RPG systems (stats, 6-slot wardrobe, rank progression, inventory, shifts), save slots, and full Light/Dark mode support.

---

## 1. Architecture Overview

The codebase separates **core engine logic**, **story content**, and **UI presentation**:

| Directory / File | Responsibility |
| :--- | :--- |
| `src/engine/types.ts` | Core schemas (`PlayerState`, `Passage`, `ClothingItem`, `InventoryItem`, `RankDefinition`, `SaveSlotData`) |
| `src/engine/evaluator.ts` | Sandboxed expression evaluator, `{{...}}` interpolation, and semicolon-delimited effect executor |
| `src/engine/parser.ts` | Twine/SugarCube-inspired `.twee` parser supporting metadata headers, nested conditionals, and gated choices |
| `src/engine/engine.ts` | State transitions, wardrobe/inventory actions, rank promotion, and `localStorage`/JSON serialization |
| `src/story/world.ts` | World configuration: starting stats, rank ladder, wardrobe items, and inventory items |
| `src/story/opening.twee.ts` | Story chapters authored in Twine-style markup |
| `src/story/index.ts` | Compiles `.twee` chapters and exports `STORY_PASSAGES` and `WORLD_CONFIG` |
| `src/components/` | SugarCube-inspired UI (`StatusSidebar`, `PassageView`, `TitleScreen`, `SaveLoadModal`) |

---

## 2. Writing New Passages (Twine / SugarCube-Style Syntax)

Edit `src/story/opening.twee.ts` or create a new chapter file (e.g., `src/story/chapter2.twee.ts`) and merge it in `src/story/index.ts`.

Each passage begins with `:: passage_id [optional tags]`:

```twee
:: private_alcove [casino shift mature]
@title: The Curtained Alcove
@location: Upper Floor · The Velvet Ledger
@image: /src/assets/images/velvet_salon_interior_1796929151763.jpg
@onEnter: flags.visited_alcove = true; heat += 5

Narrative prose goes here. Separate paragraphs with blank lines.

You can interpolate stats, computed values, or flags inline:
Remaining debt: {{debt | currency}} · Presentation: {{presentation}}/100 · Alias: {{flags.cover_name}}

<<if presentation >= 45 && wearing("pearl_studs")>>
Matron Vane nods once toward the velvet booth, satisfied with your poise.
<<elseif presentation >= 25>>
You keep your eyes lowered as you set down the crystal tray.
<<else>>
Your posture immediately draws a sharp glance from the pit steward.
<</if>>

[[Pour the reserve rye -> after_shift_alley | | skill += 4; payShiftWage(); advanceShift()]]
[[Slip the brass ledger key -> vault_hallway | hasItem("service_keycard") | suspicion += 6]]
[[Request a private table assignment -> vip_intro | rankAtLeast("server") | heat += 5 | Requires Floor Server Rank]]
```

### Passage Header Metadata

| Header | Purpose |
| :--- | :--- |
| `@title:` | Display title shown at the top of the passage and in save slots |
| `@location:` | Scene location subtitle above the passage heading |
| `@image:` | Optional header image path (e.g., `/src/assets/images/...`) |
| `@onEnter:` | Effect statements executed automatically when entering the passage |

### Choice Syntax

`[[Choice Label -> target_passage_id | condition | effects | optional_locked_hint]]`

- **Always available**: `[[Continue -> next_scene]]`
- **With effects**: `[[Keep quiet -> next_scene | | willpower += 3; suspicion -= 2]]`
- **Hidden until met** *(omit 4th segment)*: `[[Open safe -> safe_room | hasItem("vault_ledger_scrap") | skill += 5]]`
- **Visible as locked with reason** *(include 4th segment)*: `[[Enter VIP Salon -> vip_salon | rankAtLeast("hostess") | | Requires Hostess Rank]]`

---

## 3. Variables, Computed Metrics & Helper Functions

### Primary Stats (`src/story/world.ts`)

| Variable | Range | Description |
| :--- | :--- | :--- |
| `debt` | `0+` | Currency owed (formatted with `{{debt \| currency}}`) |
| `suspicion` | `0–100` | Base suspicion before clothing modifiers |
| `femininity` | `0–100` | Base presentation / poise before outfit bonuses |
| `skill` | `0–100` | Bartending, dealing, and undercover craft |
| `willpower` | `0–100` | Composure and resistance |
| `heat` | `0–100` | Tension / arousal meter |

### Computed & System Variables

| Identifier | Description |
| :--- | :--- |
| `presentation` | `femininity` + sum of equipped clothing `femininityBonus` (clamped `0–100`) |
| `effectiveSuspicion` | `suspicion` + sum of equipped clothing `suspicionMod` (clamped `0–100`) |
| `outfitBonus` | Sum of equipped clothing `femininityBonus` values |
| `day`, `shift`, `shiftsCompleted` | Current day counter, shift period (`Morning` / `Afternoon` / `Evening` / `Late Night`), and total shifts worked |
| `rank`, `rankTitle`, `rankOrder` | Current job rank ID, display title, and numeric tier (`0–4`) |

### Built-in Condition Helpers

- `hasItem("item_id")` / `hasItem("item_id", 2)` — Checks inventory quantity
- `itemCount("item_id")` — Returns integer count held
- `ownsCloth("cloth_id")` — True if garment is unlocked in Wardrobe
- `wearing("cloth_id")` — True if garment is currently equipped
- `visited("passage_id")` / `visitCount("passage_id")` — Passage visit checks
- `rankAtLeast("server")` — True if player rank tier meets or exceeds target rank
- `canPromote()` — True when `presentation`, `skill`, and `effectiveSuspicion` qualify for the next rank

Supported operators: `&&`, `||`, `!`, `==`, `!=`, `>=`, `<=`, `>`, `<`, `+`, `-`, `*`, `/`, and parentheses `( )`.

---

## 4. Effect Statements

Separate multiple statements with semicolons (`;`) inside `@onEnter:` or a choice's 3rd segment:

```twee
debt -= 500; suspicion += 4; femininity += 5; willpower = 70
flags.met_matron = true; flags.clue_count += 1
addItem("vault_ledger_scrap"); removeItem("calming_tonic", 1)
unlockCloth("ivory_silk_blouse"); equipCloth("ivory_silk_blouse")
setRank("bartender"); promoteIfEligible()
payShiftWage(); advanceShift()
```

- `payShiftWage()` deducts the current rank's `shiftPay` from `debt` and increments `shiftsCompleted`.
- `advanceShift()` steps `Morning → Afternoon → Evening → Late Night → Next Day Morning`.

---

## 5. Adding Clothing, Inventory Items & Chapters

### Adding Clothing (`src/story/world.ts`)

Clothing slots are `"head"`, `"top"`, `"bottom"`, `"footwear"`, `"lingerie"`, and `"accessory"`:

```ts
velvet_choker: {
  id: 'velvet_choker',
  name: 'Black Velvet Choker',
  slot: 'accessory',
  femininityBonus: 8,
  suspicionMod: -3,
  minRank: 'server',
  description: 'Delicate ribbon clasp with a brass charm.',
  tags: ['salon', 'mature'],
},
```

### Adding Inventory Items (`src/story/world.ts`)

Item categories are `"key"`, `"intel"`, `"consumable"`, and `"personal"`. Consumables can run effects directly from the Satchel:

```ts
calming_tonic: {
  id: 'calming_tonic',
  name: 'Mint & Bitters Vial',
  category: 'consumable',
  description: 'Pocket apothecary drops that steady trembling hands.',
  usable: true,
  consumeOnUse: true,
  useEffect: 'willpower += 8; suspicion -= 3',
},
```

### Merging Additional Chapters (`src/story/index.ts`)

```ts
import {parseTweeStory} from '../engine/parser';
import {OPENING_TWEE_SOURCE} from './opening.twee';
import {CHAPTER_2_SOURCE} from './chapter2.twee';

export const STORY_PASSAGES = {
  ...parseTweeStory(OPENING_TWEE_SOURCE),
  ...parseTweeStory(CHAPTER_2_SOURCE),
};
```

---

## 6. Testing & Development

```bash
# Run engine unit tests
npx tsx --test src/engine/engine.test.ts

# Type-check & production build
npm run lint
npm run build
```
