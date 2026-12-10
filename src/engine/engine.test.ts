import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advanceSceneBeat,
  canPromoteRank,
  canTravel,
  chooseSceneOption,
  computeDerivedMetrics,
  createInitialState,
  equipClothingItem,
  exportSaveJson,
  getActiveSceneAndBeat,
  getNpcsAtLocation,
  getTotalUnreadMessages,
  importSaveJson,
  passTimeSlot,
  performRoomAction,
  promotePlayerIfEligible,
  selectSubLocation,
  sendPhoneReply,
  sleepAtApartment,
  submitSceneInput,
  talkToNpc,
  travelToLocation,
  useInventoryItem,
} from './gameEngine.ts';
import {GAME_WORLD} from '../game/world.ts';

function playThroughOpeningToUndercover() {
  let state = createInitialState(GAME_WORLD);
  assert.equal(canTravel(state), false, 'starts inside opening scene');

  // Step through opening buzz -> messages -> agree -> return to apartment
  state = advanceSceneBeat(state, GAME_WORLD);
  const yesChoice = getActiveSceneAndBeat(state, GAME_WORLD)!.beat.choices!.find(
    (c) => c.id === 'reply_yes',
  )!;
  state = chooseSceneOption(state, yesChoice, GAME_WORLD);
  state = advanceSceneBeat(state, GAME_WORLD);
  assert.equal(state.activeScene, null, 'opening scene resolves back to Apartment hub');
  assert.equal(canTravel(state), true, 'travel unlocks once scene completes');
  assert.ok(state.unlockedLocationIds.includes('cafe'));

  // Travel to Cafe -> triggers waiting prompt
  state = travelToLocation(state, 'cafe', GAME_WORLD);
  assert.equal(state.activeScene?.sceneId, 'scene_cafe_waiting');
  state = submitSceneInput(state, 'Morgan', GAME_WORLD);
  assert.equal(state.flags.playerName, 'Morgan');

  // Reunion -> The Ask -> Notary -> Back to Cafe hub
  const silenceChoice = getActiveSceneAndBeat(state, GAME_WORLD)!.beat.choices![0];
  state = chooseSceneOption(state, silenceChoice, GAME_WORLD);
  const signChoice = getActiveSceneAndBeat(state, GAME_WORLD)!.beat.choices![0];
  state = chooseSceneOption(state, signChoice, GAME_WORLD);
  state = advanceSceneBeat(state, GAME_WORLD);
  assert.equal(state.stats.debt, 500000);
  assert.equal(state.inventory.promissory_note, 1);

  // Return to Apartment -> triggers One Week Later
  state = travelToLocation(state, 'apartment', GAME_WORLD);
  assert.equal(state.activeScene?.sceneId, 'scene_apartment_week_later');
  state = advanceSceneBeat(state, GAME_WORLD); // to moretti_sms
  state = advanceSceneBeat(state, GAME_WORLD); // back to apartment hub
  assert.ok(state.day >= 8);
  assert.ok(state.unlockedLocationIds.includes('iron_anchor'));

  // Travel to Iron Anchor -> triggers Collection Terms -> Accept
  state = travelToLocation(state, 'iron_anchor', GAME_WORLD);
  assert.equal(state.activeScene?.sceneId, 'scene_iron_anchor_terms');
  state = advanceSceneBeat(state, GAME_WORLD); // to proposal
  const acceptChoice = getActiveSceneAndBeat(state, GAME_WORLD)!.beat.choices!.find(
    (c) => c.id === 'accept_deal',
  )!;
  state = chooseSceneOption(state, acceptChoice, GAME_WORLD);
  state = advanceSceneBeat(state, GAME_WORLD); // back to iron anchor hub

  return state;
}

test('full prologue lifecycle unlocks Velvet Ledger, cover kit, phone alert, and NPCs', () => {
  const state = playThroughOpeningToUndercover();
  assert.equal(state.rank, 'bartender');
  assert.ok(state.unlockedLocationIds.includes('velvet_ledger'));
  assert.ok(state.unlockedLocationIds.includes('harbor_office'));
  assert.ok(state.unlockedLocationIds.includes('canal_arcade'));
  assert.ok(state.wardrobe.includes('ivory_silk_blouse'));
  assert.ok(getTotalUnreadMessages(state) >= 1);
});

test('refusing Moretti triggers clean bad ending state', () => {
  let state = createInitialState(GAME_WORLD);
  state = advanceSceneBeat(state, GAME_WORLD);
  state = chooseSceneOption(
    state,
    getActiveSceneAndBeat(state, GAME_WORLD)!.beat.choices![0],
    GAME_WORLD,
  );
  state = advanceSceneBeat(state, GAME_WORLD);
  state = travelToLocation(state, 'cafe', GAME_WORLD);
  state = submitSceneInput(state, 'Morgan', GAME_WORLD);
  state = chooseSceneOption(
    state,
    getActiveSceneAndBeat(state, GAME_WORLD)!.beat.choices![0],
    GAME_WORLD,
  );
  state = chooseSceneOption(
    state,
    getActiveSceneAndBeat(state, GAME_WORLD)!.beat.choices![0],
    GAME_WORLD,
  );
  state = advanceSceneBeat(state, GAME_WORLD);
  state = travelToLocation(state, 'apartment', GAME_WORLD);
  state = advanceSceneBeat(state, GAME_WORLD);
  state = advanceSceneBeat(state, GAME_WORLD);
  state = travelToLocation(state, 'iron_anchor', GAME_WORLD);
  state = advanceSceneBeat(state, GAME_WORLD);

  const refuseChoice = getActiveSceneAndBeat(state, GAME_WORLD)!.beat.choices!.find(
    (c) => c.id === 'refuse_deal',
  )!;
  state = chooseSceneOption(state, refuseChoice, GAME_WORLD);
  assert.ok(state.gameOverReason !== null);
  assert.equal(canTravel(state), false);
});

test('wardrobe presentation enables inspection, shifts pay debt & cash tips, and NPCs follow schedules', () => {
  let state = playThroughOpeningToUndercover();

  // Equip cover kit items
  state = equipClothingItem(state, 'ivory_silk_blouse', GAME_WORLD);
  state = equipClothingItem(state, 'obsidian_pencil_skirt', GAME_WORLD);
  state = equipClothingItem(state, 'kitten_heel_pumps', GAME_WORLD);
  state = equipClothingItem(state, 'pearl_studs', GAME_WORLD);
  state = equipClothingItem(state, 'lace_camisole', GAME_WORLD);

  const derived = computeDerivedMetrics(state, GAME_WORLD);
  assert.ok(derived.presentation >= 38);

  // Move to Evening at Velvet Ledger so inspection & shift & Helena Vane are active
  state = travelToLocation(state, 'velvet_ledger', GAME_WORLD);
  while (state.timeSlotIndex !== 2) {
    state = passTimeSlot(state, GAME_WORLD);
  }
  const npcsEvening = getNpcsAtLocation(state, 'velvet_ledger', GAME_WORLD);
  assert.ok(npcsEvening.some((n) => n.npc.id === 'vane'));
  assert.ok(npcsEvening.some((n) => n.npc.id === 'nadia'));

  // Talk to Nadia -> back out
  state = talkToNpc(state, 'nadia', GAME_WORLD);
  assert.equal(state.activeScene?.sceneId, 'scene_talk_nadia');
  state = chooseSceneOption(
    state,
    getActiveSceneAndBeat(state, GAME_WORLD)!.beat.choices![0],
    GAME_WORLD,
  );
  state = advanceSceneBeat(state, GAME_WORLD);
  assert.equal(state.activeScene, null);

  // Select Locker Room -> Pass Inspection
  state = selectSubLocation(state, 'salon_lockers', GAME_WORLD);
  const loc = GAME_WORLD.locations.velvet_ledger;
  const lockers = loc.subLocations.find((s) => s.id === 'salon_lockers')!;
  const inspectAct = lockers.actions.find((a) => a.id === 'salon_inspection')!;
  state = performRoomAction(state, inspectAct, GAME_WORLD);
  assert.equal(state.activeScene?.sceneId, 'scene_floor_inspection');
  state = chooseSceneOption(
    state,
    getActiveSceneAndBeat(state, GAME_WORLD)!.beat.choices![0],
    GAME_WORLD,
  );
  state = advanceSceneBeat(state, GAME_WORLD);
  assert.equal(state.flags.passed_inspection, true);

  // Work Backbar Shift (Wait until Afternoon/Evening if needed)
  if (state.timeSlotIndex === 0) {
    state = passTimeSlot(state, GAME_WORLD);
  }
  const debtBefore = state.stats.debt;
  const cashBefore = state.stats.cash;
  const backbar = loc.subLocations.find((s) => s.id === 'salon_backbar')!;
  const shiftAct = backbar.actions.find((a) => a.id === 'work_bar_shift')!;
  state = performRoomAction(state, shiftAct, GAME_WORLD);
  state = advanceSceneBeat(state, GAME_WORLD);

  assert.equal(state.shiftsCompleted, 1);
  assert.ok(state.stats.debt < debtBefore, 'debt reduced by shift wage');
  assert.ok(state.stats.cash > cashBefore, 'cash increased by tips');
  assert.equal(state.inventory.vault_ledger_scrap, 1);
});

test('sleep at home restores full energy and phone replies + save JSON round-trip work cleanly', () => {
  let state = playThroughOpeningToUndercover();
  state.stats.energy = 15;
  state = travelToLocation(state, 'apartment', GAME_WORLD);
  state = sleepAtApartment(state, GAME_WORLD);
  assert.equal(state.stats.energy, state.stats.maxEnergy);
  assert.equal(state.timeSlotIndex, 0);

  // Reply to Moretti prep ping
  state = sendPhoneReply(state, 'moretti', 'moretti_prep_compliant', GAME_WORLD);
  assert.ok(state.repliedPhoneIds.includes('moretti_prep_compliant'));

  // Consumable test
  state.inventory.calming_tonic = 1;
  state.stats.suspicion = 20;
  state = useInventoryItem(state, 'calming_tonic', GAME_WORLD);
  assert.equal(state.stats.suspicion, 16);
  assert.equal(state.inventory.calming_tonic ?? 0, 0);

  // Rank promotion test
  state = equipClothingItem(state, 'ivory_silk_blouse', GAME_WORLD);
  state = equipClothingItem(state, 'obsidian_pencil_skirt', GAME_WORLD);
  state = equipClothingItem(state, 'kitten_heel_pumps', GAME_WORLD);
  state = equipClothingItem(state, 'pearl_studs', GAME_WORLD);
  state = equipClothingItem(state, 'lace_camisole', GAME_WORLD);
  state.stats.skill = 28;
  assert.equal(canPromoteRank(state, GAME_WORLD), true);
  state = promotePlayerIfEligible(state, GAME_WORLD);
  assert.equal(state.rank, 'server');

  // Export & import roundtrip
  const json = exportSaveJson(state, GAME_WORLD, 'Check');
  const imported = importSaveJson(json);
  assert.ok(imported);
  assert.equal(imported.state.rank, 'server');
  assert.equal(imported.state.day, state.day);
});
