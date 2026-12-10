# Velvet Ledger — Life-Sim & Narrative RPG Engine

A ground-up browser life-simulation and narrative RPG engine modeled after the layout and loop of *Second Skin*: a persistent collapsible left sidebar, location/room card hubs, time-slot NPC schedules, multi-beat visual-novel scenes, 6-slot wardrobe presentation, burner phone messaging, Light & Dark modes, and save/export slots.

---

## 1. Architecture Overview

| Directory / File | Responsibility |
| :--- | :--- |
| `src/engine/types.ts` | Core schemas (`GameState`, `DistrictDefinition`, `LocationDefinition`, `SubLocationDefinition`, `RoomAction`, `SceneDefinition`, `SceneBeat`, `NpcDefinition`) |
| `src/engine/gameEngine.ts` | Pure state reducers: calendar progression, Energy/Hygiene loop, scene beat runner, NPC presence queries, wardrobe, phone threads, and localStorage/JSON saves |
| `src/game/world.ts` | Top-level `GAME_WORLD` config, rank ladder, story arcs, arrival triggers, tips, and phone message templates |
| `src/game/locations.ts` | Districts (`DISTRICTS`), city locations (`LOCATIONS`), sub-location room cards, and room actions |
| `src/game/npcs.ts` | NPC definitions (`NPCS`), time-slot/weekday schedules, room placement, and live sidebar quest hints |
| `src/game/items.ts` | 6-slot clothing items (`CLOTHING_ITEMS`) and satchel consumables/keys/intel (`INVENTORY_ITEMS`) |
| `src/game/scenes.ts` | Multi-beat visual-novel dialogues, input prompts, choices, and NPC conversations (`SCENES`) |
| `src/components/` | UI shell (`Sidebar`, `LocationHubView`, `SceneStage`, `CityMapView`, `StoriesView`, `PhoneView`, `StashView`, `SettingsSavesView`, `TitleScreen`) |

---

## 2. How Gameplay Works

- **Location Hubs (`LocationHubView`)**: When you are not inside a scripted scene (`activeScene === null`), `<main>` displays interactive **Room / Sub-Location Cards** (e.g. *Your Room*, *Bathroom*, *Staff Locker Room*, *Brass Backbar*). Cards surface `EVENT` badges and `<NPC> is here` indicators.
- **Active Scenes (`SceneStage`)**: Entering an `EVENT` room action, NPC dialogue, or arrival trigger locks city travel, `Pass Time`, and `Sleep` until the scene completes back to a location hub.
- **Time & Vitality Loop**: Actions advance time across 4 daily slots (`Morning` → `Afternoon` → `Evening` → `Late Night` → next Day), spend `Energy`, and trim `Hygiene`. Rest at *Your Apartment* or visit *Harborview Café* between evening salon shifts.
- **Money Split**: Base salon shift wages automatically pay down your `Debt` to Vincent Moretti, while floor tips go to your pocket `Cash` to buy boutique clothes and consumables.

---

## 3. Authoring Guide

### Adding a New Room Card or Action (`src/game/locations.ts`)

Add a `SubLocationDefinition` entry inside any location's `subLocations` array:

```ts
{
  id: 'salon_back_alley',
  locationId: 'velvet_ledger',
  name: 'Loading Door',
  subtitle: 'Crates of bitters and unmanifested ledgers arrive after dusk.',
  hasEventBadge: (state) => state.flags.saw_crate !== true,
  actions: [
    {
      id: 'inspect_crates',
      label: 'Check Shipping Labels',
      subtitle: 'Spend 12 Energy to copy manifest codes.',
      energyCost: 12,
      timeAdvance: 1,
      condition: (state) => state.shiftsCompleted >= 1,
      isLocked: (state) =>
        state.stats.skill < 15 ? 'Requires Skill 15' : null,
      onPerform: (ctx) => {
        ctx.adjustStat('skill', 3);
        ctx.setFlag('saw_crate', true);
        return 'Copied two canal freight numbers into your notes.';
      },
    },
  ],
}
```

### Adding a Multi-Beat Scene (`src/game/scenes.ts`)

Define a `SceneDefinition` with `entryBeatId` and a `beats` map. Beats support optional speaker banners, atmospheric images, `{{variable}}` interpolation, `@input` prompts (`inputPrompt`), branching `choices`, or linear `nextBeatId` chaining:

```ts
scene_alley_drop: {
  id: 'scene_alley_drop',
  title: 'Midnight Drop',
  locationId: 'velvet_ledger',
  summary: 'An unmarked envelope waits beside the alley lockers.',
  skippable: true,
  entryBeatId: 'start',
  beats: {
    start: {
      id: 'start',
      speakerName: 'Vincent Moretti',
      speakerRole: 'Creditor · Pier 7',
      locationLabel: 'Canal Alley · Late Night',
      paragraphs: [
        'Your debt currently stands at {{debt | currency}}.',
        'Check locker 12 before Helena opens the velvet drapes.',
      ],
      choices: [
        {
          id: 'pocket_note',
          label: 'Take the cipher slip',
          onChoose: (ctx) => {
            ctx.addItem('vault_ledger_scrap', 1);
            ctx.adjustStat('suspicion', 3);
          },
        },
      ],
    },
  },
}
```

### Adding an Arrival Trigger (`src/game/world.ts`)

Push an entry into `GAME_WORLD.arrivalTriggers` to auto-start a scene when travelling to a location under specific flags:

```ts
{
  id: 'trig_custom_event',
  locationId: 'velvet_ledger',
  sceneId: 'scene_alley_drop',
  once: true,
  priority: 25,
  condition: (state) => state.shiftsCompleted >= 2,
}
```

### Adding an NPC & Schedule (`src/game/npcs.ts`)

```ts
presence: [
  {
    locationId: 'velvet_ledger',
    subLocationId: 'salon_floor',
    timeSlots: ['Evening', 'Late Night'],
    weekdaysOnly: false,
    condition: (s) => s.flags.passed_inspection === true,
    statusText: 'Reviewing roulette payouts near table three',
  },
],
```

---

## 4. Development & Verification

```bash
# Run engine unit tests
npx tsx --test src/engine/engine.test.ts

# Type-check & lint
npm run lint

# Production bundle
npm run build
```
