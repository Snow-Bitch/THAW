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
| `src/components/` | SugarCube-inspired UI (`StatusSidebar`, `PassageView`, `TravelModal`, `PhoneModal`, `TitleScreen`, `SaveLoadModal`) |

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
| `@locationId:` | Associates this passage with a `WORLD_CONFIG.locations` ID (e.g. `cafe`, `apartment`) |
| `@mode:` | Sets `hub` (allows travelling) or `scene` (locks travelling); also settable via `[hub]` / `[scene]` passage tags |
| `@image:` | Optional header image path (e.g., `/src/assets/images/...`) |
| `@onEnter:` | Effect statements executed automatically when entering the passage |
| `@input:` | Text prompt directive (`@input: flagField -> nextPassageId \| Label \| Button`) |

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
- `unlockLocation("id")` / `lockLocation("id")` / `setLocation("id")` manage city travel access and active location.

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

## 6. Phone & Messaging System

Passages can push incoming messages to the player's phone and gate story text or choices on replies.

### Defining Contacts, Messages & Replies (`src/story/world.ts`)

```ts
contacts: {
  moretti: { id: 'moretti', name: 'Vincent Moretti', role: 'Creditor' },
},
phoneMessages: {
  moretti_prep_ping: {
    id: 'moretti_prep_ping',
    contactId: 'moretti',
    text: 'Alley keycard cleared. Get into uniform before roll call.',
    replyIds: ['moretti_prep_compliant', 'moretti_prep_guarded'],
  },
},
phoneReplies: {
  moretti_prep_compliant: {
    id: 'moretti_prep_compliant',
    label: 'Acknowledge & check in',
    text: 'Inside the locker room now.',
    effects: 'suspicion -= 2',
    npcFollowUp: 'Good. Keep your eyes open.',
  },
}
```

### Triggering & Checking Messages in `.twee`

- **Trigger a scripted message (idempotent per message ID)**: `triggerText("moretti_prep_ping")`
- **Send an inline custom message**: `receiveText("moretti", "Meet me by the canal at two.")`
- **Condition helpers**: `unreadCount()`, `hasUnread("moretti")`, `replied("moretti_prep_compliant")`

---

## 7. Locations, Travelling, Triggered Scenes & NPCs

Like SugarCube life-sims (*Second Skin*, etc.), *Velvet Ledger* separates **free-roam location hubs** from **active story scenes** so players can explore the city, trigger location events, and talk to people—while locking travel whenever a scene is in progress.

### Hubs vs. Scenes (Travel Locking)

- **Free-roam Hub (`[hub]` tag or `@mode: hub`)**: The player is between events (e.g., `loc_apartment [apartment hub]`, `dressing_room [casino hub]`). **Travel is enabled**, and available **People Here** and **Scenes Here** appear automatically below the passage text.
- **Active Scene (`[scene]` / `[prologue]` tag or `@mode: scene`)**: Any dialogue, shift, prologue event, or triggered encounter. **Travel is locked** until a choice returns the player to a `[hub]` passage.

```twee
:: loc_cafe [cafe hub]
@title: Harborview Café
@location: Harborfront · Ferry Row
@locationId: cafe

Rain beads along the front glass...

[[Order coffee -> loc_cafe | shift != "Late Night" | willpower += 4]]
```

### Defining Locations (`src/story/world.ts`)

```ts
locations: {
  cafe: {
    id: 'cafe',
    name: 'Harborview Café',
    district: 'Harborfront · Ferry Row',
    description: 'Chipped ceramic mugs and dockside rumors.',
    hubPassageId: 'loc_cafe',
    unlockHint: 'Optional hint shown while locked',
  },
}
```

- Set `initialLocationId` and `initialUnlockedLocations` in `WORLD_CONFIG`.
- Unlock additional places mid-story with `unlockLocation("velvet_ledger")` inside `@onEnter:` or choice effects.

### Triggering Scenes at Locations (`WORLD_CONFIG.locationScenes`)

Locations support both **automatic arrival scenes** (`autoTrigger: true`) and **manual selectable scenes** (`autoTrigger: false`) gated by stats, shifts, items, or flags:

```ts
locationScenes: {
  apt_door_envelope: {
    id: 'apt_door_envelope',
    locationId: 'apartment',
    title: 'A Damp Envelope Under the Door',
    description: 'Something paper-thin sits beneath your threshold.',
    targetPassageId: 'scene_apt_envelope',
    condition: 'visited("dressing_room")',
    autoTrigger: true,   // Fires automatically when travelling to apartment
    once: true,          // Never repeats once triggered
    priority: 10,
  },
  cafe_ferry_whispers: {
    id: 'cafe_ferry_whispers',
    locationId: 'cafe',
    title: 'Overhear the Canal Stevedores',
    description: 'Two dockhands near the stove are trading secrets.',
    targetPassageId: 'scene_cafe_whispers',
    condition: 'flags.completed_first_shift == true',
    autoTrigger: false,  // Appears under "Scenes Here" in loc_cafe
    once: true,
  },
}
```

> Make sure `targetPassageId` points to a `[scene]` passage whose choices eventually lead back to a `[hub]` passage so travel re-enables.

### Talking to People at Locations (`WORLD_CONFIG.npcs`)

NPCs use ordered `presence` rules so characters appear only at specific places and shifts:

```ts
npcs: {
  clara: {
    id: 'clara',
    name: 'Clara Lin',
    role: 'Server · Harborview Café',
    talkPassageId: 'talk_clara',
    presence: [
      {
        locationId: 'cafe',
        condition: 'shift != "Late Night"',
        statusText: 'Wiping down the espresso bar beside the rainy window',
      },
    ],
  },
}
```

When the player is at a matching `[hub]` location, `Clara Lin` automatically appears under **People Here** with a **Talk** button that enters `talk_clara` (`[scene]`).

### Location Condition Helpers

- `atLocation("cafe")` — True if the player is currently at `cafe`
- `locationUnlocked("canal_arcade")` — True if `canal_arcade` is unlocked for travel
- `npcAt("clara", "cafe")` — True if `clara` is present at `cafe` right now
- `sceneTriggered("apt_door_envelope")` — True if that scene ID has already fired

---

## 8. Testing & Development

```bash
# Run engine unit tests
npx tsx --test src/engine/engine.test.ts

# Type-check & production build
npm run lint
npm run build
```
