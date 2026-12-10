import test from 'node:test';
import assert from 'node:assert/strict';
import {parseTweeStory} from './parser';
import {
  applyChoice,
  applyTextInput,
  buildSavePayload,
  canTravel,
  createInitialState,
  deserializeSave,
  equipClothingItem,
  getAvailableNpcsAtLocation,
  getAvailableScenesAtLocation,
  getTotalUnreadMessages,
  markPhoneThreadRead,
  normalizePlayerName,
  renderPassage,
  sendCustomPhoneMessage,
  sendPhoneReply,
  serializeSave,
  talkToNpc,
  travelToLocation,
  triggerLocationScene,
  useInventoryItem,
} from './engine';
import {computeEffectiveMetrics, evaluateCondition, executeEffects} from './evaluator';
import {STORY_PASSAGES, WORLD_CONFIG} from '../story';

test('parses Twine-style passages, metadata, conditionals, choices, and bottom @input directives', () => {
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

:: ask_name [prologue]
@title: A Corner Table

They call out a name across the café.

@input: playerName -> cafe_reunion | What do they call you? | Answer
`;
  const parsed = parseTweeStory(sample);
  assert.ok(parsed.intro);
  assert.equal(parsed.intro.title, 'Opening Scene');
  assert.equal(parsed.intro.location, 'Harbor Alley');
  assert.deepEqual(parsed.intro.tags, ['prologue']);
  assert.equal(parsed.intro.choices.length, 1);
  assert.equal(parsed.intro.choices[0].showWhenLocked, true);
  assert.equal(parsed.intro.choices[0].lockedHint, 'Needs Willpower 50');

  assert.ok(parsed.ask_name);
  assert.deepEqual(parsed.ask_name.inputPrompt, {
    field: 'playerName',
    nextPassageId: 'cafe_reunion',
    placeholder: 'What do they call you?',
    buttonLabel: 'Answer',
  });
  // Verify the @input directive is stripped from prose blocks
  assert.equal(parsed.ask_name.blocks.length, 1);
  assert.equal(parsed.ask_name.blocks[0].type, 'text');
  if (parsed.ask_name.blocks[0].type === 'text') {
    assert.ok(!parsed.ask_name.blocks[0].content.includes('@input:'));
  }
});

test('computes effective presentation and suspicion from equipped wardrobe', () => {
  let state = createInitialState(WORLD_CONFIG, STORY_PASSAGES);
  const initialMetrics = computeEffectiveMetrics(state, WORLD_CONFIG);
  assert.equal(initialMetrics.presentation, 8);
  assert.equal(initialMetrics.effectiveSuspicion, 0 + 4 + 4 + 3);

  const unlocked = executeEffects(
    'unlockCloth("ivory_silk_blouse"); unlockCloth("obsidian_pencil_skirt")',
    state,
    WORLD_CONFIG,
  ).nextState;

  state = equipClothingItem(unlocked, 'ivory_silk_blouse', WORLD_CONFIG);
  state = equipClothingItem(state, 'obsidian_pencil_skirt', WORLD_CONFIG);

  const dressedMetrics = computeEffectiveMetrics(state, WORLD_CONFIG);
  assert.equal(dressedMetrics.outfitFemininityBonus, 19);
  assert.equal(dressedMetrics.presentation, 27);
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

test('handles @input naming flow, choices, shift wages, inventory consumables, and rank promotion', () => {
  let state = createInitialState(WORLD_CONFIG, STORY_PASSAGES);
  const startRendered = renderPassage(
    STORY_PASSAGES[state.currentPassageId],
    state,
    WORLD_CONFIG,
  );
  assert.equal(startRendered.id, 'cafe_waiting');
  assert.ok(startRendered.inputPrompt);
  assert.equal(startRendered.inputPrompt.field, 'playerName');
  assert.equal(startRendered.inputPrompt.nextPassageId, 'cafe_reunion');
  assert.equal(startRendered.inputPrompt.placeholder, 'What do they call you?');
  assert.equal(startRendered.inputPrompt.buttonLabel, 'Answer');
  assert.equal(normalizePlayerName('  aLex   mErCeR '), 'Alex Mercer');

  state = applyTextInput(
    state,
    startRendered.inputPrompt.field,
    '  aLex   mErCeR ',
    startRendered.inputPrompt.nextPassageId,
    STORY_PASSAGES,
    WORLD_CONFIG,
  );
  assert.equal(state.currentPassageId, 'cafe_reunion');
  assert.equal(state.flags.playerName, 'Alex Mercer');
  const reunionRendered = renderPassage(
    STORY_PASSAGES[state.currentPassageId],
    state,
    WORLD_CONFIG,
  );
  assert.match(reunionRendered.paragraphs[0], /Alex Mercer/);

  // Advance to opening_note via onEnter hook simulation & test choices
  state = {
    ...state,
    ...executeEffects('debt = 48500; addItem("promissory_note")', state, WORLD_CONFIG).nextState,
    currentPassageId: 'opening_note',
  };
  const noteRendered = renderPassage(STORY_PASSAGES.opening_note, state, WORLD_CONFIG);
  const firstChoice = noteRendered.choices[0].choice;
  state = applyChoice(state, firstChoice, STORY_PASSAGES, WORLD_CONFIG);

  assert.equal(state.currentPassageId, 'moretti_terms');
  assert.equal(state.flags.checked_clinic_records, true);
  assert.equal(state.stats.skill, 15);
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
  assert.equal(state.shift, 'Evening');

  // Check promotion condition
  state = executeEffects('femininity += 35; skill += 15', state, WORLD_CONFIG).nextState;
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
  assert.equal(restored.state.stats.debt, 0);
  assert.equal(restored.state.currentPassageId, 'cafe_waiting');
});

test('triggers incoming phone messages, tracks unread, and handles replies and custom texts', () => {
  let state = createInitialState(WORLD_CONFIG, STORY_PASSAGES);
  state = executeEffects('suspicion = 20', state, WORLD_CONFIG).nextState;
  assert.equal(getTotalUnreadMessages(state), 0);

  // Trigger scripted message
  state = executeEffects('triggerText("moretti_prep_ping")', state, WORLD_CONFIG).nextState;
  assert.equal(getTotalUnreadMessages(state), 1);
  assert.equal(evaluateCondition('hasUnread("moretti")', state, WORLD_CONFIG), true);

  // Idempotent trigger does not duplicate
  state = executeEffects('triggerText("moretti_prep_ping")', state, WORLD_CONFIG).nextState;
  assert.equal(state.phone.moretti.messages.length, 1);

  // Mark read
  state = markPhoneThreadRead(state, 'moretti');
  assert.equal(getTotalUnreadMessages(state), 0);

  // Send scripted reply -> applies effects & NPC follow-up
  const prevSusp = state.stats.suspicion;
  state = sendPhoneReply(state, 'moretti', 'moretti_prep_compliant', WORLD_CONFIG);
  assert.equal(state.stats.suspicion, prevSusp - 2);
  assert.equal(evaluateCondition('replied("moretti_prep_compliant")', state, WORLD_CONFIG), true);
  assert.equal(state.phone.moretti.messages.length, 3);
  assert.equal(state.phone.moretti.pendingReplies.length, 0);

  // Send custom message
  state = sendCustomPhoneMessage(state, 'moretti', 'On my way out.', WORLD_CONFIG);
  assert.equal(state.phone.moretti.messages.length, 4);
  assert.equal(state.phone.moretti.messages[3].text, 'On my way out.');
});

test('enforces scene-only travel lock, fires auto-trigger scenes, manual scenes, and NPC talk', () => {
  let state = createInitialState(WORLD_CONFIG, STORY_PASSAGES);

  // During prologue scene (cafe_waiting), travelling is forbidden
  assert.equal(canTravel(state, STORY_PASSAGES), false);
  const blockedTravel = travelToLocation(state, 'apartment', STORY_PASSAGES, WORLD_CONFIG);
  assert.equal(blockedTravel.currentPassageId, 'cafe_waiting');
  assert.equal(blockedTravel.currentLocationId, 'cafe');

  // Move to dressing_room ([hub]) as if entering free-roam
  const dressingPassage = STORY_PASSAGES.dressing_room;
  state = {
    ...state,
    ...executeEffects(dressingPassage.onEnter, state, WORLD_CONFIG).nextState,
    currentPassageId: 'dressing_room',
    currentLocationId: 'velvet_ledger',
    visitedCounts: {...state.visitedCounts, dressing_room: 1},
    shift: 'Evening',
  };

  assert.equal(canTravel(state, STORY_PASSAGES), true);
  assert.equal(evaluateCondition('locationUnlocked("canal_arcade")', state, WORLD_CONFIG), true);

  // At Velvet Ledger during Evening, both Helena Vane & Nadia Novak are present
  const salonNpcs = getAvailableNpcsAtLocation(state, 'velvet_ledger', WORLD_CONFIG).map(
    (entry) => entry.npc.id,
  );
  assert.ok(salonNpcs.includes('vane'));
  assert.ok(salonNpcs.includes('nadia'));

  // Talking to Nadia enters [scene] and locks travel until returning to hub
  state = talkToNpc(state, 'nadia', STORY_PASSAGES, WORLD_CONFIG);
  assert.equal(state.currentPassageId, 'talk_nadia');
  assert.equal(canTravel(state, STORY_PASSAGES), false);
  const blockedMidTalk = travelToLocation(state, 'apartment', STORY_PASSAGES, WORLD_CONFIG);
  assert.equal(blockedMidTalk.currentPassageId, 'talk_nadia');

  // Finish talking via return choice back to dressing_room hub
  const talkRendered = renderPassage(STORY_PASSAGES.talk_nadia, state, WORLD_CONFIG);
  const returnChoice = talkRendered.choices.find(
    (c) => c.choice.targetPassageId === 'dressing_room',
  );
  assert.ok(returnChoice);
  state = applyChoice(state, returnChoice.choice, STORY_PASSAGES, WORLD_CONFIG);
  assert.equal(state.currentPassageId, 'dressing_room');
  assert.equal(canTravel(state, STORY_PASSAGES), true);

  // Travelling to Apartment triggers the one-time autoTrigger scene (scene_apt_envelope)
  state = travelToLocation(state, 'apartment', STORY_PASSAGES, WORLD_CONFIG);
  assert.equal(state.currentLocationId, 'apartment');
  assert.equal(state.currentPassageId, 'scene_apt_envelope');
  assert.equal(canTravel(state, STORY_PASSAGES), false);

  // Finish scene -> arrive in loc_apartment [hub]
  const envRendered = renderPassage(STORY_PASSAGES.scene_apt_envelope, state, WORLD_CONFIG);
  state = applyChoice(state, envRendered.choices[0].choice, STORY_PASSAGES, WORLD_CONFIG);
  assert.equal(state.currentPassageId, 'loc_apartment');
  assert.equal(canTravel(state, STORY_PASSAGES), true);
  assert.equal(state.inventory.parent_ferry_stub, 1);

  // Manual scene at Apartment is listed and can be triggered
  const aptScenes = getAvailableScenesAtLocation(state, 'apartment', WORLD_CONFIG);
  assert.ok(aptScenes.some((s) => s.id === 'apt_mirror_routine'));
  state = triggerLocationScene(state, 'apt_mirror_routine', STORY_PASSAGES, WORLD_CONFIG);
  assert.equal(state.currentPassageId, 'scene_apt_mirror');
  assert.equal(canTravel(state, STORY_PASSAGES), false);
});
