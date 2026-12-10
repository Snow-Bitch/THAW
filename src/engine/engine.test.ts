import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advanceSceneBeat,
  canTravel,
  chooseSceneOption,
  createInitialState,
  getActiveSceneAndBeat,
  performRoomAction,
  sendPhoneReply,
  sleepAtApartment,
  travelToLocation,
} from './gameEngine.ts';
import {GAME_WORLD} from '../game/world.ts';
import {LOCATIONS} from '../game/locations.ts';

test('monday wake scene then apartment hub allows travel', () => {
  let state = createInitialState(GAME_WORLD);
  assert.equal(state.activeScene?.sceneId, 'scene_monday_wake');
  assert.equal(canTravel(state), false);

  const ready = getActiveSceneAndBeat(state, GAME_WORLD)!.beat.choices!.find(
    (c) => c.id === 'get_ready',
  )!;
  state = chooseSceneOption(state, ready, GAME_WORLD);

  const leave = getActiveSceneAndBeat(state, GAME_WORLD)!.beat.choices!.find(
    (c) => c.id === 'to_city',
  )!;
  state = chooseSceneOption(state, leave, GAME_WORLD);

  assert.equal(state.activeScene, null);
  assert.equal(canTravel(state), true);
  assert.ok(state.unlockedLocationIds.includes('pizza_job'));
  assert.equal(state.flags.playerName, 'Andrew');
});

test('pizza shift on day 1 triggers mom phone thread', () => {
  let state = createInitialState(GAME_WORLD);
  // Finish wake scene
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

  state = travelToLocation(state, 'pizza_job', GAME_WORLD);
  // Move to afternoon so mid-shift condition can fire
  state = {...state, timeSlotIndex: 1};
  const work = LOCATIONS.pizza_job.subLocations
    .find((s) => s.id === 'slice_counter')!
    .actions.find((a) => a.id === 'work_shift')!;
  state = performRoomAction(state, work, GAME_WORLD);

  assert.equal(state.flags.mom_text_started, true);
  assert.ok(state.phone.mom);
  assert.ok(state.phone.mom.messages.length >= 1);
});

test('phone replies schedule cafe meeting two days out', () => {
  let state = createInitialState(GAME_WORLD);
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
  state = travelToLocation(state, 'pizza_job', GAME_WORLD);
  state = {...state, timeSlotIndex: 1};
  const work = LOCATIONS.pizza_job.subLocations
    .find((s) => s.id === 'slice_counter')!
    .actions.find((a) => a.id === 'work_shift')!;
  state = performRoomAction(state, work, GAME_WORLD);

  state = sendPhoneReply(state, 'mom', 'mom_r1_yes', GAME_WORLD);
  state = sendPhoneReply(state, 'mom', 'mom_r2_ok', GAME_WORLD);

  assert.equal(state.flags.mom_meeting_scheduled, true);
  assert.equal(state.flags.mom_meeting_day, state.day + 2);
  assert.ok(state.unlockedLocationIds.includes('cafe'));
});

test('refusing Moretti marks bad ending 0', () => {
  let state = createInitialState(GAME_WORLD);
  // Jump flags to Moretti meeting
  state = {
    ...state,
    activeScene: null,
    flags: {
      ...state.flags,
      moretti_contacted: true,
      signed_loan: true,
      mom_no_show: true,
    },
    unlockedLocationIds: [...state.unlockedLocationIds, 'iron_anchor'],
    stats: {...state.stats, debt: 500000},
  };
  state = travelToLocation(state, 'iron_anchor', GAME_WORLD);
  assert.equal(state.activeScene?.sceneId, 'scene_iron_anchor_terms');

  // booth -> pitch
  state = advanceSceneBeat(state, GAME_WORLD);
  const refuse = getActiveSceneAndBeat(state, GAME_WORLD)!.beat.choices!.find(
    (c) => c.id === 'refuse',
  )!;
  state = chooseSceneOption(state, refuse, GAME_WORLD);
  assert.ok(state.gameOverReason?.includes('BAD ENDING 0'));
});
