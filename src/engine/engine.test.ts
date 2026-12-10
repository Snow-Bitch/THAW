import test from 'node:test';
import assert from 'node:assert/strict';
import {parseTweeStory} from './parser';
import {
  applyChoice,
  createInitialState,
  deserializeSave,
  equipClothingItem,
  renderPassage,
  serializeSave,
  buildSavePayload,
  useInventoryItem,
} from './engine';
import {computeEffectiveMetrics, evaluateCondition, executeEffects} from './evaluator';
import {STORY_PASSAGES, WORLD_CONFIG} from '../story';

test('parses Twine-style passages, metadata, conditionals, and choices', () => {
  const sample = `
:: intro [prologue]
@title: Opening Scene
@location: Harbor Alley
@onEnter: flags.seen_intro = true

Debt is {{debt | currency}}.

<<if willpower >= 60>>
Steady nerves.
<<else>>
Shaky hands.
<</if>>

[[Next -> next_scene | willpower >= 50 | skill += 5 | Needs Willpower 50]]
`;
  const parsed = parseTweeStory(sample);
  assert.ok(parsed.intro);
  assert.equal(parsed.intro.title, 'Opening Scene');
  assert.equal(parsed.intro.location, 'Harbor Alley');
  assert.deepEqual(parsed.intro.tags, ['prologue']);
  assert.equal(parsed.intro.choices.length, 1);
  assert.equal(parsed.intro.choices[0].showWhenLocked, true);
  assert.equal(parsed.intro.choices[0].lockedHint, 'Needs Willpower 50');
});

test('computes effective presentation and suspicion from equipped wardrobe', () => {
  let state = createInitialState(WORLD_CONFIG, STORY_PASSAGES);
  const initialMetrics = computeEffectiveMetrics(state, WORLD_CONFIG);
  assert.equal(initialMetrics.presentation, 12);
  assert.equal(initialMetrics.effectiveSuspicion, 14 + 4 + 4 + 3);

  const unlocked = executeEffects(
    'unlockCloth("ivory_silk_blouse"); unlockCloth("obsidian_pencil_skirt")',
    state,
    WORLD_CONFIG,
  ).nextState;

  state = equipClothingItem(unlocked, 'ivory_silk_blouse', WORLD_CONFIG);
  state = equipClothingItem(state, 'obsidian_pencil_skirt', WORLD_CONFIG);

  const dressedMetrics = computeEffectiveMetrics(state, WORLD_CONFIG);
  assert.equal(dressedMetrics.outfitFemininityBonus, 19);
  assert.equal(dressedMetrics.presentation, 31);
  assert.equal(dressedMetrics.outfitSuspicionMod, -4 - 4 + 3);
});

test('evaluates conditional text and gated choices accurately', () => {
  let state = createInitialState(WORLD_CONFIG, STORY_PASSAGES);
  const dressingPassage = STORY_PASSAGES.dressing_room;

  // Before equipping undercover gear, floor_inspection choice is locked
  const renderedLow = renderPassage(dressingPassage, state, WORLD_CONFIG);
  const inspectLow = renderedLow.choices.find(
    (c) => c.choice.targetPassageId === 'floor_inspection',
  );
  assert.ok(inspectLow);
  assert.equal(inspectLow.available, false);
  assert.match(renderedLow.paragraphs.join(' '), /street clothes/i);

  // Unlock and equip undercover clothes to exceed presentation 24
  state = executeEffects(
    'equipCloth("ivory_silk_blouse"); equipCloth("obsidian_pencil_skirt"); equipCloth("kitten_heel_pumps")',
    state,
    WORLD_CONFIG,
  ).nextState;

  const renderedHigh = renderPassage(dressingPassage, state, WORLD_CONFIG);
  const inspectHigh = renderedHigh.choices.find(
    (c) => c.choice.targetPassageId === 'floor_inspection',
  );
  assert.ok(inspectHigh);
  assert.equal(inspectHigh.available, true);
  assert.match(renderedHigh.paragraphs.join(' '), /tailored silk/i);
});

test('applies choices, shift wages, inventory consumables, and rank promotion', () => {
  let state = createInitialState(WORLD_CONFIG, STORY_PASSAGES);
  const startRendered = renderPassage(
    STORY_PASSAGES[state.currentPassageId],
    state,
    WORLD_CONFIG,
  );
  const firstChoice = startRendered.choices[0].choice;
  state = applyChoice(state, firstChoice, STORY_PASSAGES, WORLD_CONFIG);

  assert.equal(state.currentPassageId, 'moretti_terms');
  assert.equal(state.flags.checked_clinic_records, true);
  assert.equal(state.stats.skill, 18);
  assert.ok(state.wardrobeOwned.includes('ivory_silk_blouse'));
  assert.equal(state.inventory.calming_tonic, 1);

  // Use calming tonic consumable
  const prevWillpower = state.stats.willpower;
  state = useInventoryItem(state, 'calming_tonic', WORLD_CONFIG);
  assert.equal(state.stats.willpower, prevWillpower + 8);
  assert.equal(state.inventory.calming_tonic, undefined);

  // Pay shift wage as bartender
  state = executeEffects('setRank("bartender"); payShiftWage(); advanceShift()', state, WORLD_CONFIG).nextState;
  assert.equal(state.stats.debt, 48500 - 650);
  assert.equal(state.shiftsCompleted, 1);
  assert.equal(state.shift, 'Late Night');

  // Check promotion condition
  state = executeEffects('femininity += 30; skill += 15', state, WORLD_CONFIG).nextState;
  assert.equal(evaluateCondition('canPromote()', state, WORLD_CONFIG), true);
  state = executeEffects('promoteIfEligible()', state, WORLD_CONFIG).nextState;
  assert.equal(state.rank, 'server');
});

test('serializes and deserializes save payload cleanly', () => {
  const state = createInitialState(WORLD_CONFIG, STORY_PASSAGES);
  const payload = buildSavePayload('slot1', 'Ledger Slot I', state, STORY_PASSAGES, WORLD_CONFIG);
  const json = serializeSave(payload);
  const restored = deserializeSave(json);
  assert.ok(restored);
  assert.equal(restored.slotId, 'slot1');
  assert.equal(restored.state.stats.debt, 48500);
  assert.equal(restored.state.currentPassageId, 'opening_note');
});
